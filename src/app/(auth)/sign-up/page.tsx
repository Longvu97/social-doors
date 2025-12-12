import SignupView from "./view";
import { Suspense } from "react";

export default function Signup() {
  return (
    <Suspense>
      <SignupView />
    </Suspense>
  );
}