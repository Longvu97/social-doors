'use server';

import { requireAuthAPI } from '@/lib/auth-utils';
import Entity from '@/lib/modals/entity';
import dbConnect from '@/lib/MongodbConnection';
import { SUPPORT_TYPES } from '@/const/settings';
import { PostType } from '@/const/types/post.type';

export async function mutatePost(payload: PostType) {
  const auth = await requireAuthAPI();
  if (auth.error) {
    throw new Error(auth.error);
  }

  await dbConnect();

  const newConn = new Entity({ ...payload, type: SUPPORT_TYPES.POST });

  await newConn.save();
}
