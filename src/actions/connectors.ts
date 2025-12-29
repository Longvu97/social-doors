'use server';

import { revalidatePath } from 'next/cache';
import { Document, Types } from 'mongoose';

import Entity from '@/lib/modals/entity';
import dbConnect from '@/lib/MongodbConnection';
import { CONNECTOR_STATUSES, FACEBOOK_URL, SUPPORT_SUBTYPES } from '@/const/settings';
import { ConnectorType, CredentialType, SubtypeType } from '@/const/types/connector.type';
import { requireAuthAPI } from '@/lib/auth-utils';

async function getFbAvatar(credential: CredentialType) {
  const { id, access_token } = credential;
  const response = await fetch(
    `${FACEBOOK_URL}/${id}/picture?access_token=${access_token}&redirect=0`
  );

  const { data } = await response.json();

  return data.url;
}

const getAvatarBySubtype: Record<SubtypeType, (credential: CredentialType) => Promise<string>> = {
  facebook: getFbAvatar,
  threads: async () => '',
};

export async function getAvatar(
  subtype: SubtypeType,
  credential: CredentialType,
): Promise<string> {
  const avatarFn = getAvatarBySubtype[subtype];
  if (!avatarFn) {
    throw new Error(`Unsupported subtype: ${subtype}`);
  }

  const result = await avatarFn(credential);
  
  return result;
}

export async function mutateConnector(payload: ConnectorType, credentials: CredentialType[], reauth: boolean) {
  const auth = await requireAuthAPI();
  if (auth.error) {
    throw new Error(auth.error);
  }

  const userId = new Types.ObjectId(auth.session?.user.id);

  await dbConnect();

  if (payload.id) {
    if (reauth) {
      const newCredential = credentials.find(({ id }) => id === payload.platformId);
      if (!newCredential) {
        throw new Error('newCredential not found');
      }

      const newAvatar = await getAvatar(payload.subtype, newCredential);
      payload = {
        ...payload,
        name: newCredential.name,
        avatar: newAvatar,
        accessToken: newCredential.access_token,
        userId,
      };
    }

    const { id, ...rest } = payload;

    await Entity.updateOne({ _id: id }, { $set: rest });
  } else {
    const newConns: Document[] = [];
    await Promise.all(
      credentials.map(async (credential) => {
        const avatar = await getAvatar(payload.subtype, credential);
        const conn = {
          ...payload,
          name: credential.name,
          avatar,
          status: CONNECTOR_STATUSES.AUTHORIZED,
          platformId: credential.id,
          userId,
        };

        if (payload.subtype === SUPPORT_SUBTYPES.FACEBOOK) {
          conn.accessToken = credential.access_token;
        }

        const newConn = new Entity(conn);

        newConns.push(newConn);
      })
    );

    const bulkOps = newConns.map(connDoc => ({
      insertOne: { document: connDoc.toObject() }
    }));

    await Entity.bulkWrite(bulkOps);
  }

  revalidatePath('/connectors');
}

export async function removeConnector(id: string) {
  const auth = await requireAuthAPI();
  if (auth.error) {
    throw new Error(auth.error);
  }

  await dbConnect();
  await Entity.findByIdAndDelete(id);

  revalidatePath('/connectors');
}
