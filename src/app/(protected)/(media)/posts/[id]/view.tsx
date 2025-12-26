'use client';

import { Empty, Spin } from "antd";
import { useCallback, useEffect, useState } from "react";

import { PostDetailType } from "@/const/types/post.type";
import { ONE_HOUR } from "@/const/settings";
import Detail from "./detail";

export default function PostDetailView({ postId }: { postId: string}) {
  const [data, setData] = useState<PostDetailType>();
  const [loading, setLoading] = useState(false);

  const fetchPost = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/posts/${postId}`, { next: { revalidate: ONE_HOUR }});
      if (response.ok) {
        const post: PostDetailType = await response.json();

        console.log({ post });
        

        setData(post);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  return (
    <Spin spinning={loading} size="large">
      {(() => {
        if (loading) {
          return null;
        }

        if (!data) {
          return <Empty />;
        }

        return <Detail post={data} />;
      })()}
    </Spin>
  )
}