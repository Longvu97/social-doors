import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  if (!code) {
    return NextResponse.json({ error: 'Missing code' }, { status: 400 });
  }

  const client_id = encodeURIComponent(process.env.FACEBOOK_CLIENT_ID!);
  const client_secret = encodeURIComponent(process.env.FACEBOOK_CLIENT_SECRET!);
  const redirect_uri = encodeURIComponent(process.env.FACEBOOK_REDIRECT_URI!);

  const tokenUrl = `https://graph.facebook.com/v16.0/oauth/access_token?client_id=${client_id}&redirect_uri=${redirect_uri}&client_secret=${client_secret}&code=${encodeURIComponent(code)}`;

  const tokenRes = await fetch(tokenUrl, { method: 'GET' });
  if (!tokenRes.ok) {
    const txt = await tokenRes.text();
    return NextResponse.json({ error: 'Token exchange failed', detail: txt }, { status: 500 });
  }
  const tokenData = await tokenRes.json();
  console.log({ tokenData });


  const accessToken: string = tokenData.access_token;

  let finalAccessToken = accessToken;

  try {
    const exchangeUrl = `https://graph.facebook.com/v16.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${client_id}&client_secret=${client_secret}&fb_exchange_token=${encodeURIComponent(accessToken)}`;
    const exchangeRes = await fetch(exchangeUrl);
    console.log({ exchangeRes });
    
    if (exchangeRes.ok) {
      const exchanged = await exchangeRes.json();
      console.log({ exchanged });
      
      if (exchanged.access_token) {
        finalAccessToken = exchanged.access_token;
      }
    }
  } catch (e) {
    // Silently fail if token exchange fails, use original token
  }

  const meRes = await fetch(`https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(finalAccessToken)}`);
  const me = meRes.ok ? await meRes.json() : null;

  const redirectUrl = new URL('/connectors', req.url);
  redirectUrl.searchParams.set('accessToken', finalAccessToken);
  if (me) {
    redirectUrl.searchParams.set('userId', me.id || '');
  }

  return NextResponse.redirect(redirectUrl.toString());
}
