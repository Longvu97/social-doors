'use server';

import Entity from '@/app/lib/modals/entity';
import dbConnect from '@/app/lib/MongodbConnection';
import { upload as facebookUpload, UploadParamsType as FacebookUploadParamsType } from '@/app/lib/post-connectors/facebook';
import { upload as threadsUpload, UploadParamsType as ThreadsUploadParamsType } from '@/app/lib/post-connectors/threads';
import { getFileToBase64 } from '@/app/lib/s3/utils';

type FUNCTION_CONNECT_TYPES = FacebookUploadParamsType | ThreadsUploadParamsType

const POST_CONNECTORS: Record<string, (...args: FUNCTION_CONNECT_TYPES[]) => Promise<object>> = {
  facebook: facebookUpload,
  threads: threadsUpload,
};

import { SUPPORT_CONNECTOR } from "@/const/settings";

type CustomDescriptionType = Record<SUPPORT_CONNECTOR | string, string>;
type PostPayload = {
  connectorIds: string[];
  description: string;
  customDescriptions: CustomDescriptionType | undefined;
  scheduleTime?: string;
  isSchedule: boolean,
  files: [];
  uploadId?: string;
  userId: string;
};

export async function mutatePost(payload: PostPayload) {
  await dbConnect();

  const connectors = await Entity.find(
    { _id: { $in: payload.connectorIds } },
    { subtype: 1, credentials: 1 }
  );

  const filesWithBase64 = await Promise.all(
    payload.files.map(async (file) => {
      const { name } = file as { name: string };
      const filePath = `${payload.userId}/${payload.uploadId}/${name}`;
      const base64 = await getFileToBase64(filePath);

      return Object.assign({}, file, { base64 });
    })
  );
  payload.files = filesWithBase64 as typeof payload.files;

    const response = await Promise.allSettled(
      connectors.map(conn => {
        const handler = POST_CONNECTORS[conn.subtype];
        return handler({
          credentials: conn.credentials,
          description: payload.description,
          files: payload.files,
          scheduleTime: payload.scheduleTime,
          isSchedule: payload.isSchedule,
        });
      })
    );

  // console.log({ response });

  // const post = await Entity.create({
  //   type: 'post',
  //   ...payload,
  // });

  // return post;
}