import { Suspense } from "react";

import SigninView from "./view";

export default function Signin() {
  return (
    <Suspense>
      <SigninView />
    </Suspense>
  )
}
