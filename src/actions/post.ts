'use server';

import Entity from '@/app/lib/modals/entity';
import dbConnect from '@/app/lib/MongodbConnection';
import { PostType } from '@/const/types/post.type';


export async function mutatePost(payload: PostType) {
  await dbConnect();

  const newConn = new Entity({ ...payload, type: 'post', userId: 'longvu123' });

  await newConn.save();
}