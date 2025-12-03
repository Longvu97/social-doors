import { NextResponse } from 'next/server';

export async function GET() {
  const state = crypto.randomUUID();

  const client_id = process.env.FACEBOOK_CLIENT_ID!;
  const redirect_uri = process.env.FACEBOOK_REDIRECT_URI!;
  const scope = encodeURIComponent('email,public_profile');
  const fbAuthUrl = `https://www.facebook.com/v16.0/dialog/oauth?client_id=${client_id}&redirect_uri=${encodeURIComponent(redirect_uri)}&state=${state}&scope=${scope}&response_type=code`;

  return NextResponse.json({ url: fbAuthUrl });
}