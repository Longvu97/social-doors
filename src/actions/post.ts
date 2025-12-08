'use server';

import Entity from '@/app/lib/modals/entity';
import dbConnect from '@/app/lib/MongodbConnection';

import { SUPPORT_CONNECTOR } from "@/const/settings";

type CustomDescriptionType = Record<SUPPORT_CONNECTOR | string, string>;
type PostPayload = {
  connectorIds: string[];
  description: string;
  customDescriptions: CustomDescriptionType | undefined;
  schedule?: string;
  isSchedule: boolean,
  files: string[];
  uploadId?: string;
};

export async function mutatePost(payload: PostPayload) {
  await dbConnect();

  const newConn = new Entity({ ...payload, type: 'post', userId: 'longvu123' });

  await newConn.save();
}