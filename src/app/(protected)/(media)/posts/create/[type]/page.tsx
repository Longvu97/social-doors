import { API_URL } from "@/const/settings";
import { SubtypePostTypes } from "@/const/types/post.type";

import CreatePostView from './views/create';

async function getConnectors() {
  const conns = await fetch(`${API_URL}/api/connectors`, { cache: 'no-store' });

  return conns.json();
}

export default async function CreatePost({ params }: { params: Promise<{ type: SubtypePostTypes }> }) {
  const { type } = await params;

  const conns = await getConnectors();
  return (
    <>
      <h1>Create {type}</h1>
      <br/>
      <CreatePostView connectors={conns} type={type} />
    </>
  )
}
