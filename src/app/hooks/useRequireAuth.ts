"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useRequireAuth(path: string = '') {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    
    if (!session && (path && !path.includes('sign-up'))) {
      router.push("/sign-in");
    }
  }, [session, status, router, path]);

  return { session, status, isLoading: status === "loading" };
}
