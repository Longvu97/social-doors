import { getAuthSession } from "./auth";
import { redirect } from "next/navigation";

// Use this in Server Components
export async function requireAuth() {
  const session = await getAuthSession();
  console.log({ session });
  
  
  if (!session?.user) {
    redirect("/sign-in");
  }
  
  return session;
}

// Use this in API routes
export async function requireAuthAPI() {
  const session = await getAuthSession();
  
  if (!session?.user) {
    return { error: "Unauthorized", status: 401 };
  }
  
  return { session, status: 200 };
}
