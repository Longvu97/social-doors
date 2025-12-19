import chunk from 'lodash.chunk';
import { SendMessageBatchCommand } from "@aws-sdk/client-sqs";
import { ActionAfterCompletion, CreateScheduleCommand, CreateScheduleCommandInput, FlexibleTimeWindowMode } from '@aws-sdk/client-scheduler';

import dayjsClient from "@/lib/dayjs";
import { ENV, EVENT_SCHEDULER, EVENT_SCHEDULER_ROLE, PUBLISH_QUEUES, SUPPORT_SUBTYPES } from "@/const/settings";
import { ConnectorPostType, PostConnectorMapType } from "@/const/types/post.type";
import { SubtypeType } from "@/const/types/connector.type";

import sqsClient from "../aws/sqsClient";
import schedulerClient from '../aws/schedulerClient';

const THIRTY_DAYS =  30 * 24 * 60;

type ConnectorSubtypeGroupType = Record<
  SubtypeType,
  (ConnectorPostType & { connectorId: string })[]
>;

async function triggerByEventBridge(
  params: { postId: string; subtype: SubtypeType; connectorIds: string[]; scheduleTime: number },
  notAvailablePlatform: boolean
) {
  const { postId, subtype, connectorIds, scheduleTime } = params;

  await Promise.all(
    connectorIds.map(async (connectorId) => {
      const params: CreateScheduleCommandInput = {
        Name: `publish-${postId}-${connectorId}-${ENV}`,
        ScheduleExpression: `at(${dayjsClient.unix(scheduleTime).utc().format('YYYY-MM-DDTHH:mm')})`,
        FlexibleTimeWindow: { Mode: FlexibleTimeWindowMode.OFF },
        Target: {
          Arn: EVENT_SCHEDULER,
          RoleArn: EVENT_SCHEDULER_ROLE,
          EventBridgeParameters: {
            DetailType: `schedulePost.${subtype}`,
            Source: `social-doors-web-${ENV}`,
          },
          Input: JSON.stringify({ postId, connectorId, notAvailablePlatform }),
        },
        ActionAfterCompletion: ActionAfterCompletion.DELETE,
      };
      
      const command = new CreateScheduleCommand(params);

      await schedulerClient.send(command);
    })
  );

  console.log('triggerByEventBridge', 'connectorIds completed', connectorIds);
}

async function triggerBySQS({ postId, subtype, connectorIds }: { postId: string; subtype: SubtypeType; connectorIds: string[] }) {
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

  console.log('triggerBySQS', 'connectorIds completed', connectorIds);
}

export async function triggerPublish(postId: string, connectors: PostConnectorMapType, scheduleTime?: number) {
  const connSubtypeMatch: ConnectorSubtypeGroupType = {} as ConnectorSubtypeGroupType;
  for (const [connectorId, dataConn] of Object.entries(connectors)) {
    const { subtype } = dataConn;
    if (!connSubtypeMatch[subtype]) {
      connSubtypeMatch[subtype] = [];
    }

    connSubtypeMatch[subtype].push({ connectorId, ...dataConn });
  }

  let isFacebookSchedule = false;
  if (scheduleTime) {
    const nowUtc = dayjsClient.utc();
    const diffInMinutes = dayjsClient(scheduleTime).diff(nowUtc, 'minute');
    isFacebookSchedule = diffInMinutes >= 10 && diffInMinutes <= THIRTY_DAYS;
  }

  await Promise.all(
    Object.entries(connSubtypeMatch).map(async ([subtype, data]) => {
      const connectorIds = data.map(({ connectorId }) => connectorId);

      const params = {
        postId,
        subtype: subtype as SubtypeType,
        connectorIds,
      };

      if (scheduleTime) {
        if (subtype === SUPPORT_SUBTYPES.FACEBOOK && isFacebookSchedule) {
          await triggerBySQS(params);
        } else {
          const notAvailablePlatform = subtype === SUPPORT_SUBTYPES.FACEBOOK;
          await triggerByEventBridge({ ...params, scheduleTime }, notAvailablePlatform);
        }

        return;
      }

      await triggerBySQS(params);
    })
  );
}
