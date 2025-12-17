import { SubtypePostTypes } from "@/const/types/post.type";

import CreatePostView from './views/create';


export default async function CreatePost({ params }: { params: Promise<{ type: SubtypePostTypes }> }) {
  const { type } = await params;

  return (
    <>
      <h1>Create {type}</h1>
      <br/>
      <CreatePostView type={type} />
    </>
  )
}
