'use client'

import { useCallback, useEffect, useState } from 'react';
import { Flex, Pagination, Row, Spin } from 'antd';

import PostCard from '@/components/Post/PostCard';
import { PostType } from '@/const/types/post.type';
import { ONE_HOUR } from '@/const/settings';

export default function ListPostView() {
  const [data, setData] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPagination, setCurrentPagination] = useState({ page: 1, size: 10 });

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const urlParams = new URLSearchParams({
        page: String(currentPagination.page - 1),
        limit: String(currentPagination.size),
      });

      const response = await fetch(`/api/posts?${urlParams.toString()}`, { next: { revalidate: ONE_HOUR } });

      if (!response.ok) {
        throw new Error(`Error fetching posts: ${response.statusText}`);
      }

      const posts: PostType[] = await response.json();
      setData(posts);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  }, [currentPagination.page, currentPagination.size]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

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
          onChange={(page, size) => {
            setCurrentPagination({ page, size });
          }}
          current={currentPagination.page}
          pageSize={currentPagination.size}
        />
      </Row>
    </Spin>
  )
}
