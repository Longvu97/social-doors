'use client'

import { Suspense, useEffect } from "react";
import { useSession } from "next-auth/react";

import SigninForm from "./signInForm"
import { useRouter } from "next/navigation";

export default function SigninView() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push('/posts');
  
      router.refresh();
    }
  }, [router, session]);

  return (
    <Suspense>
      <SigninForm />
    </Suspense>
  )
}
