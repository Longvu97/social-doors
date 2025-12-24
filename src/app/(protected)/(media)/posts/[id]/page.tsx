import { Suspense } from "react";
import { Types } from "mongoose";

import Entity from "@/lib/modals/entity";
import { getAuthSession } from "@/lib/auth";

import PostDetailView from "./view";

export default async function PostDetail({ params }: { params: Promise<{ id: string }>}) {
  const session = await getAuthSession();
  const userId = session?.user.id;
  const { id } = await params;

  const postDoc = await Entity.findOne({
    _id: new Types.ObjectId(id),
    userId: new Types.ObjectId(userId),
  }).lean();

  const post = postDoc
    ? JSON.parse(JSON.stringify(postDoc))
    : null;

  return (
    <Suspense>
      <PostDetailView post={post} />
    </Suspense>
  )
}
