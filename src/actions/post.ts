'use server';

import chunk from 'lodash.chunk';
import { SendMessageBatchCommand } from '@aws-sdk/client-sqs';

import { requireAuthAPI } from '@/lib/auth-utils';
import Entity from '@/lib/modals/entity';
import dbConnect from '@/lib/MongodbConnection';
import { ENV, PUBLISH_QUEUES, SUPPORT_TYPES } from '@/const/settings';
import { ConnectorPostType, PostType } from '@/const/types/post.type';
import sqsClient from '@/lib/sqsClient';
import { SubtypeType } from '@/const/types/connector.type';

type ConnectorSubtypeGroupType = Record<
  SubtypeType,
  (ConnectorPostType & { connectorId: string })[]
>;

export async function mutatePost(payload: PostType) {
  const auth = await requireAuthAPI();
  if (auth.error) {
    throw new Error(auth.error);
  }

  await dbConnect();

  const post = new Entity({ ...payload, type: SUPPORT_TYPES.POST });
  const { _id } = await post.save();

  const postId = _id.toString();

  const connSubtypeMatch: ConnectorSubtypeGroupType = {} as ConnectorSubtypeGroupType;
  for (const [connectorId, dataConn] of Object.entries(payload.connectors)) {
    const { subtype } = dataConn;
    if (!connSubtypeMatch[subtype]) {
      connSubtypeMatch[subtype] = [];
    }

    connSubtypeMatch[subtype].push({ connectorId, ...dataConn });
  }

  for (const [subtype, data] of Object.entries(connSubtypeMatch)) {
    const connectorIds = data.map(({ connectorId }) => connectorId);
    for (const batch of chunk(connectorIds, 10)) {
      const params = {
        QueueUrl: PUBLISH_QUEUES[subtype as keyof typeof PUBLISH_QUEUES],
        Entries: batch.map((connectorId: string) => ({
          Id: connectorId,
          MessageBody: JSON.stringify({
            postId: postId,
            connectorId: connectorId
          }),
          MessageGroupId: postId,
        })),
      };
  
      const command = new SendMessageBatchCommand(params);
      await sqsClient.send(command);
    }
  }
}
