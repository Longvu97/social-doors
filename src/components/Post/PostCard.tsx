/* eslint-disable @next/next/no-img-element */
'use client'

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { PostType } from '@/const/types/post.type'
import dayjsClient from '@/lib/dayjs'
import { DeleteOutlined, FileImageOutlined, UploadOutlined, YoutubeOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Flex, Row, Typography } from 'antd'
import { CONNECTOR_POST_STATUS } from '@/const/settings';

const { Paragraph, Text } = Typography;

const Subtype = ({ subtype }: { subtype: string }): React.ReactNode => {
  return (
    <div
      style={{
        background: '#6082B6',
        padding: 7,
        borderRadius: 10,
        color: 'white'
      }}
    >
      {subtype === 'video'
        ? <><YoutubeOutlined /> {subtype}</>
        : <><FileImageOutlined /> {subtype}</>
      }
    </div>
  )
}

export default function PostCard({ post }: { post: PostType }) {
  const router = useRouter();
  
  const { formatScheduleTime, isPublishSchedule } = useMemo(() => {
    if (post.scheduleTime) {
      const schedule = dayjsClient.unix(post.scheduleTime);
      return {
        formatScheduleTime: schedule.format('YYYY-MM-DD HH:mm'),
        isPublishSchedule: schedule.isAfter(dayjsClient()),
      };
    }
    return {
      formatScheduleTime: undefined,
      isPublishSchedule: undefined,
    };
  }, [post.scheduleTime]);

  const connectorStatuses = useMemo(() => {
    const connectors = Object.values(post.connectors);  
    const statuses = connectors.reduce(
      (acc, { status }) => {
        if (status === CONNECTOR_POST_STATUS.DONE) {
          acc.successed += 1;
        } else if (status === CONNECTOR_POST_STATUS.PROCCESSING) {
          acc.processing += 1;
        } else if (status === CONNECTOR_POST_STATUS.FAILED) {
          acc.failed += 1;
        }

        return acc;
      },
      { successed: 0, processing: 0, failed: 0 }
    );

    return statuses;
  }, [post.connectors]);

  const typeOfPost = post.isSchedule && post.scheduleTime
    ? <Alert message={`Scheduled: ${formatScheduleTime}`} type={isPublishSchedule ? 'warning' : 'success'} />
    : <Alert message="Published" type="success" showIcon />;

  return (
    <Card
      style={{ width: 450, height: 'auto' }}
      onClick={() => router.push(`/posts/${post._id}`)}
      hoverable
    >
      <Flex wrap gap='small' vertical>
        <Flex wrap gap='middle' justify='space-between' align='center'>
          <Subtype subtype={post.subtype} />
          <span>{typeOfPost}</span>
        </Flex>
        <Flex wrap gap='middle' justify='space-between' align='center'>
          <Paragraph
            ellipsis={{
              rows: 3
            }}
          >
            {post.description}
          </Paragraph>
        </Flex>
        {post.previewFile && (
          <img
            src={post.previewFile}
            height={200}
            style={{
              borderRadius: 10,
              width: 'auto',
              maxWidth: '100%',
              display: 'block',
              objectFit: 'cover',
            }}
            alt="asset"
          />
        )}
        <Flex gap='middle' justify='space-between' align='center'>
          <Flex wrap gap="small">
            <Text
              type="success"
              style={{ backgroundColor: '#e6fffb', padding: '2px 8px', borderRadius: 4 }}
            >
              Successed: {connectorStatuses.successed}
            </Text>
            <Text
              type="warning"
              style={{ backgroundColor: '#fffbe6', padding: '2px 8px', borderRadius: 4 }}
            >
              Processing: {connectorStatuses.processing}
            </Text>
            <Text
              type="danger"
              style={{ backgroundColor: '#fff1f0', padding: '2px 8px', borderRadius: 4 }}
            >
              Failed: {connectorStatuses.failed}
            </Text>
          </Flex>
          <Row gutter={20}>
            {post.isSchedule && post.scheduleTime && dayjsClient.unix(post.scheduleTime).isAfter(dayjsClient())
              ? 
              // add publish now later
                <Col>
                  <Button color="primary" variant="filled">
                    <UploadOutlined />
                  </Button>
                </Col>
              : ''
            }
            <Col>
              <Button
                color="danger"
                variant="solid"
                onClick={e => {
                  e.stopPropagation();
                  console.log('hello');
                }}
              >
                <DeleteOutlined />
              </Button>
            </Col>
          </Row>
        </Flex>
      </Flex>
    </Card>
  )
}
