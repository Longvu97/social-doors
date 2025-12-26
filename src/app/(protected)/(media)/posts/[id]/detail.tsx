/* eslint-disable @next/next/no-img-element */
'use client';

import { Button, Carousel, Col, Empty, Flex, Input, Row, Space } from "antd";

import { ConnectorPostDetailType, PostDetailType } from "@/const/types/post.type";
import AvatarConnector from "@/components/AvatarConnector";
import { CONNECTORS } from "@/app/(protected)/(connectors)/connectors/const";

const { TextArea } = Input;

const ConnectorCard = ({ connector }: { connector: ConnectorPostDetailType }) => {
  const { id, subtype } = connector;
  const icon = CONNECTORS[subtype].icon || CONNECTORS[subtype].iconImage;
  return (
    <div
      key={id}
      style={{
        padding: 10,
        display: 'inline-flex',
      }}
    >
      <AvatarConnector
        icon={icon}
        isSelected={true}
        onSelectedConnector={() => {}}
        connector={connector}
      />
    </div>
  )
}

export default function Detail({ post }: { post: PostDetailType }) {
  return (
    <Row>
      <Col span={16}>  
        <Flex wrap justify='flex-start'>
          {post.connectors.map((conn) => {
            return (
              <>
                <a 
                  href={`https://www.facebook.com/profile.php?id=${conn.platformId}`}
                  target="_blank"
                >
                  <ConnectorCard key={conn.id} connector={conn} />
                </a>
              </>
            )
          })}
        </Flex>
        <br />
        {post.subtype === 'video' && (
          <Flex wrap gap='small'>
            <img
              style={{ width: '49%', borderRadius: 10 }}
              src={post.previewFile}
              alt="thumbnail"
            />
            <br />
            <video
              controls
              src={post.files[0].url}
              style={{
                width: '49%',
                borderRadius: 10,
              }}
            />
          </Flex>
        )}
        {post.subtype === 'post' && post.files?.length > 0 && (
          <Carousel
            arrows
            infinite={false}
            style={{ width: '100%', maxWidth: 500, margin: '0 auto' }}
            dotPosition="bottom"
          >
            {post.files.map((file, idx) => (
              <div
                key={file.url || idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 12,
                  width: '100%',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    width: '100%',
                  }}
                >
                  <img
                    height={250}
                    style={{
                      borderRadius: 12,
                      width: 'auto',
                      maxWidth: '100%',
                      display: 'block',
                      objectFit: 'cover',
                      background: '#f2f2f2',
                      margin: 0,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      transition: 'box-shadow 0.3s',
                    }}
                    src={file.url}
                    alt={file.name || 'image'}
                    loading="lazy"
                  />
                </div>
                <div style={{ marginTop: 4, color: '#888', fontSize: 12 }}>{file.name}</div>
              </div>
            ))}
          </Carousel>
        )}
        <br />
        <Flex vertical justify="space-between">
          <TextArea
            value={post.description}
            placeholder="Enter description"
            maxLength={3000}
            showCount
            autoSize={{ minRows: 5 }}
            size="middle"
            // onChange={(e) => {}}
          />
        </Flex>
      </Col>
      <Col span={8}>
        <Row style={{ justifyContent: 'space-around' }}>
          <Space>
            <Button
              style={{ backgroundColor: '#f2e8df', color: '#fb8159'}}
            >
              Re-post
            </Button>
            <Button
              style={{
                backgroundColor: '#fb8159',
                color: '#f2e8df',
              }}
              className="no-hover-color"
            >
              Edit
            </Button>
          </Space>
        </Row>
        <br />
        <div style={{ paddingLeft: 20, paddingTop: 20, width: '100%' }}>
          <h2>Comments</h2>
          <br />
          <Space direction="vertical" style={{ width: '100%' }}>
            {post.comments?.length
              ? post.comments.map((comment, index) => (
                  <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', width: '100%' }}>
                    <TextArea
                      value={comment.content}
                      maxLength={1000}
                      autoSize={{ minRows: 2, maxRows: 6 }}
                      style={{ marginBottom: 10 }}
                    />
                  </div>
                ))
              : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description='No comments'/>
            }
          </Space>
        </div>
      </Col>
    </Row>
  )
}
