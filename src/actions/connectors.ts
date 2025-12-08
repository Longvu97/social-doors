'use server';

import Entity from '@/app/lib/modals/entity';
import dbConnect from '@/app/lib/MongodbConnection';
import { CONNECTOR_STATUSES } from '@/const/settings';
import { revalidatePath } from 'next/cache';

type BaseConnectorPayload = {
  id?: string;
  name: string;
  type: string;
  subtype: string;
};

export type FacebookCredential = {
  access_token: string;
  id: string;
  name: string;
  avatar?: string;
};

export type ConnectorCredentials = FacebookCredential;

type FacebookConnectorPayload = BaseConnectorPayload & { credentials: FacebookCredential[] };

type ConnectorPayload = FacebookConnectorPayload;

export async function mutateConnector(payload: ConnectorPayload) {
  await dbConnect();
  if (payload.id) {
    const id = payload.id;

    delete payload.id;

    if (
      payload.subtype === 'facebook' &&
      Array.isArray((payload as FacebookConnectorPayload).credentials)
    ) {
      const conn = await Entity.findById(id);
      const newCred: FacebookCredential | undefined = payload.credentials.find(({ id: socialId }) => socialId === conn.credentials.userId);
      const credentials = { ...conn.credentials, accessToken: newCred?.access_token };

      await Entity.updateOne({ _id: id }, { $set: { credentials } })
    } else {
      await Entity.findByIdAndUpdate(id, { $set: payload });
    }
  } else {
    if (
      payload.subtype === 'facebook' &&
      Array.isArray((payload as FacebookConnectorPayload).credentials)
    ) {
      const newConns = [];
      for (const resFB of (payload as FacebookConnectorPayload).credentials) {
        const conn = {
          ...payload,
          name: resFB.name,
          avatar: resFB.avatar,
          status: CONNECTOR_STATUSES.AUTHORIZED,
          credentials: {
            accessToken: resFB.access_token,
            userId: resFB.id,
          }
        }

        const newConn = new Entity(conn);

        newConns.push(newConn);
      }

      await Entity.bulkSave(newConns);
    } else {
      const newConn = new Entity(payload);

      await newConn.save();
    }
  }
  
  revalidatePath('/connectors');
}

export async function removeConnector(id: string) {
  await dbConnect();
  await Entity.findByIdAndDelete(id);

  revalidatePath('/connectors');
}
