import { NextResponse } from 'next/server';

export async function GET() {
  const state = crypto.randomUUID();

  const client_id = process.env.THREADS_CLIENT_ID || process.env.FACEBOOK_CLIENT_ID!;
  const redirect_uri = process.env.THREADS_REDIRECT_URI || process.env.FACEBOOK_REDIRECT_URI!.replace('facebook', 'threads');
  const scope = encodeURIComponent('threads_basic,threads_content_publish');
  const threadsAuthUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${client_id}&redirect_uri=${encodeURIComponent(redirect_uri)}&state=${state}&scope=${scope}&response_type=code`;

  return NextResponse.json({ url: threadsAuthUrl });
}

