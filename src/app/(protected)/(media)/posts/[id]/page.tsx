import { Suspense } from "react";

import PostDetailView from "./view";

export default async function PostDetail({ params }: { params: Promise<{ id: string }>}) {
  const { id } = await params;

  return (
    <Suspense>
      <PostDetailView postId={id} />
    </Suspense>
  )
}
