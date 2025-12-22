import { Suspense } from "react";

import ConfirmView from "./view";

export default function Confirm() {  
  return (
    <Suspense>
      <ConfirmView />
    </Suspense>
  )
}
