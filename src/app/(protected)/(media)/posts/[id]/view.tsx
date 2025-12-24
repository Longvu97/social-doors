'use client';

import { Empty } from "antd";

import { PostType } from "@/const/types/post.type";

export default function PostDetailView({ post }: { post: PostType}) {
  if (!post) {
    return <Empty />
  }

  return (
    <>
    </>
  )
}