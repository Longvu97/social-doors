'use client'

import { useEffect, useState } from 'react';
import { Flex, Pagination, Row, Spin } from 'antd';

import PostCard from '@/components/Post/PostCard';
import { PostType } from '@/const/types/post.type';

export default function ListPostView() {
  const [data, setData] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/posts', { next: { revalidate: 3600 }});
      if (response.ok) {
        const posts: PostType[] = await response.json();
        console.log({ posts });

        setData(posts);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <Spin spinning={loading} size="large">
      <Flex
        gap='middle'
        wrap
        style={{
          overflowY: 'auto',
          padding: 20,
        }}
      >
        {
          data.map((post) => (
            <PostCard post={post} key={post._id}/>
          ))
        }
      </Flex>
      <Row justify='end'>
        <Pagination
          total={data.length}
          showTotal={(total) => `Total ${total} items`}
          defaultPageSize={20}
          defaultCurrent={1}
        />
      </Row>
    </Spin>
  )
}
