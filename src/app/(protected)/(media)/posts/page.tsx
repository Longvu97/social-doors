import { Suspense } from "react";
import ListPostView from "./views/list";

export default function Post() {
  return (
    <>
      <h1>Posts</h1>
      <Suspense>
        <ListPostView />
      </Suspense>
    </>
  )
};
