/* eslint-disable @next/next/no-img-element */
'use client'

import { useMemo } from 'react';

import { PostType } from '@/const/types/post.type'
import dayjsClient from '@/lib/dayjs'
import { DeleteOutlined, FileImageOutlined, UploadOutlined, YoutubeOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Flex, Row, Typography } from 'antd'

const { Paragraph } = Typography;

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
  console.log({ post });
  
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

  const typeOfPost = post.isSchedule && post.scheduleTime
    ? <Alert message={`Scheduled: ${formatScheduleTime}`} type={isPublishSchedule ? 'warning' : 'success'} />
    : <Alert message="Published" type="success" showIcon />;

  return (
    <Card style={{ width: 450, height: 'auto' }} onClick={() => {}} hoverable>
      <Flex gap='small' vertical>
        <Flex gap='middle' justify='space-between' align='center'>
         <Subtype subtype={post.subtype} />
          <p>{typeOfPost}</p>
        </Flex>
        <Flex gap='middle' justify='space-between' align='center'>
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
        <Flex gap='middle' justify='end' align='center'>
          {/* <Avatar.Group
            shape='circle'
            max={{
              count: 5,
              style: { color: '#f56a00', backgroundColor: '#fde3cf', cursor: 'pointer' },
              popover: { trigger: 'click' },
            }}
          >
            <Avatar style={{ backgroundColor: '#fde3cf' }}>A</Avatar>
            <Avatar style={{ backgroundColor: '#f56a00' }}>K</Avatar>
            <Avatar style={{ backgroundColor: '#87d068' }} icon={<UserOutlined />} />
            <Avatar style={{ backgroundColor: '#1677ff' }} icon={<AntDesignOutlined />} />
            <Avatar style={{ backgroundColor: '#1677ff' }} icon={<AntDesignOutlined />} />
            <Avatar style={{ backgroundColor: '#1677ff' }} icon={<AntDesignOutlined />} />
            <Avatar style={{ backgroundColor: '#1677ff' }} icon={<AntDesignOutlined />} />
          </Avatar.Group> */}
          <Row gutter={20}>
            {post.isSchedule && post.scheduleTime && dayjsClient.unix(post.scheduleTime).isAfter(dayjsClient())
              ? 
                <Col>
                  <Button color="primary" variant="filled">
                    <UploadOutlined />
                  </Button>
                </Col>
              : ''
            }

            <Col>
              <Button color="danger" variant="solid">
                <DeleteOutlined />
              </Button>
            </Col>
          </Row>

        </Flex>
      </Flex>
    </Card>
  )
}
