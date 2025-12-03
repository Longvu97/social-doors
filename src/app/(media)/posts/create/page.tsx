import { API_URL } from "@/const/settings";
import CreatePostView from "./views/create";

async function getConnectors() {
  const conns = await fetch(`${API_URL}/api/connectors`, { cache: 'no-store' });

  return conns.json();
}

export default async function CreatePost() {
  const conns = await getConnectors();
  return (
    <>
      <h1>Create Post</h1>
      <br/>
      <CreatePostView connectors={conns} />
    </>
  )
}
