'use server';

import { Types } from 'mongoose';

import { requireAuthAPI } from '@/lib/auth-utils';
import Entity from '@/lib/modals/entity';
import dbConnect from '@/lib/MongodbConnection';
import { COMMENT_LIMIT, POST_SUBTYPES, SUPPORT_TYPES } from '@/const/settings';
import { PostType } from '@/const/types/post.type';
import { triggerPublish } from '@/lib/utils/post';

export async function mutatePost(payload: PostType) {
  const auth = await requireAuthAPI();
  if (auth.error) {
    throw new Error(auth.error);
  }

  if (payload.comments.length > COMMENT_LIMIT) {
    throw new Error('Comment list is greater than limit');
  }

  const newPayload = {
    ...payload,
    type: SUPPORT_TYPES.POST,
    userId: new Types.ObjectId(payload.userId),
  };

  if (payload.subtype === POST_SUBTYPES.POST && payload.files.length) {
    payload.previewFile = payload.files[0].name;
  }

  await dbConnect();

  const post = new Entity(newPayload);
  const { _id } = await post.save();

  const postId = _id.toString();

  await triggerPublish(postId, payload.connectors, payload.scheduleTime);
}
