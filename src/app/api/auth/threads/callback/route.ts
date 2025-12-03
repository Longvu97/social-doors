import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');
  const returnJson = url.searchParams.get('json') === 'true';

  if (error) {
    if (returnJson) {
      return NextResponse.json({ error }, { status: 400 });
    }
    const baseUrl = new URL(req.url);
    const redirectUrl = new URL('/auth/threads/callback', `${baseUrl.protocol}//${baseUrl.host}`);
    redirectUrl.searchParams.set('error', error);
    return NextResponse.redirect(redirectUrl.toString());
  }

  if (!code) {
    if (returnJson) {
      return NextResponse.json({ error: 'Missing code' }, { status: 400 });
    }
    const baseUrl = new URL(req.url);
    const redirectUrl = new URL('/auth/threads/callback', `${baseUrl.protocol}//${baseUrl.host}`);
    redirectUrl.searchParams.set('error', 'missing_code');
    return NextResponse.redirect(redirectUrl.toString());
  }

  const client_id = encodeURIComponent(process.env.THREADS_CLIENT_ID || process.env.FACEBOOK_CLIENT_ID!);
  const client_secret = encodeURIComponent(process.env.THREADS_CLIENT_SECRET || process.env.FACEBOOK_CLIENT_SECRET!);
  const redirect_uri = encodeURIComponent(process.env.THREADS_REDIRECT_URI || process.env.FACEBOOK_REDIRECT_URI!.replace('facebook', 'threads'));

  // Exchange code for short-lived access token
  const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${client_id}&redirect_uri=${redirect_uri}&client_secret=${client_secret}&code=${encodeURIComponent(code)}`;

  const tokenRes = await fetch(tokenUrl, { method: 'GET' });
  if (!tokenRes.ok) {
    const txt = await tokenRes.text();
    if (returnJson) {
      return NextResponse.json({ error: 'Token exchange failed', detail: txt }, { status: 500 });
    }
    const baseUrl = new URL(req.url);
    const redirectUrl = new URL('/auth/threads/callback', `${baseUrl.protocol}//${baseUrl.host}`);
    redirectUrl.searchParams.set('error', 'token_exchange_failed');
    return NextResponse.redirect(redirectUrl.toString());
  }
  const tokenData = await tokenRes.json();
  console.log({ tokenData });

  const accessToken: string = tokenData.access_token;

  // Exchange short-lived token for long-lived token
  let finalAccessToken = accessToken;

  try {
    const exchangeUrl = `https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${client_id}&client_secret=${client_secret}&fb_exchange_token=${encodeURIComponent(accessToken)}`;
    const exchangeRes = await fetch(exchangeUrl);
    
    if (exchangeRes.ok) {
      const exchanged = await exchangeRes.json();
      console.log({ exchanged });
      
      if (exchanged.access_token) {
        finalAccessToken = exchanged.access_token;
      }
    }
  } catch (e) {
    // Silently fail if token exchange fails, use original token
    console.error('Failed to exchange for long-lived token:', e);
  }

  // Get user info
  const meRes = await fetch(`https://graph.facebook.com/me?fields=id,name&access_token=${encodeURIComponent(finalAccessToken)}`);
  const me = meRes.ok ? await meRes.json() : null;

  if (returnJson) {
    return NextResponse.json({
      accessToken: finalAccessToken,
      userId: me?.id,
      userName: me?.name,
    });
  }

  // Redirect to callback page that will handle postMessage
  const baseUrl = new URL(req.url);
  const redirectUrl = new URL('/auth/threads/callback', `${baseUrl.protocol}//${baseUrl.host}`);
  redirectUrl.searchParams.set('accessToken', finalAccessToken);
  redirectUrl.searchParams.set('provider', 'threads');
  if (me) {
    redirectUrl.searchParams.set('userId', me.id || '');
    redirectUrl.searchParams.set('userName', me.name || '');
  }

  return NextResponse.redirect(redirectUrl.toString());
}

