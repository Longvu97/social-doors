'use client'

import { useMemo } from 'react';

import { PostType } from '@/const/types/post.type'
import dayjsClient from '@/lib/dayjs'
import { AntDesignOutlined, DeleteOutlined, FileImageOutlined, UploadOutlined, UserOutlined, YoutubeOutlined } from '@ant-design/icons';
import { Alert, Avatar, Button, Card, Carousel, Col, Flex, Row, Typography } from 'antd'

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
        <Carousel arrows infinite={false}>
          {post.files.map(({ name, type, url }) => 
            type === 'image' ? 
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={name}
              src={url}
              alt={name}
              width={200}
              height={200}
              style={{
                // position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'none',
              }}
            />
            :
              <video
                controls
                style={{ width: '100%', maxHeight: '100%' }}
                src={url}
                key={name}
              >
              </video>
          )}
        </Carousel>
        <Flex gap='middle' justify='space-between' align='center'>
          <Avatar.Group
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
          </Avatar.Group>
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
