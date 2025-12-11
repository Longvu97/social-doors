import { NextResponse } from "next/server";

export async function GET() {
  try {
    const facebookAppId = process.env.FACEBOOK_CLIENT_ID;
    const facebookAppSecret = process.env.FACEBOOK_CLIENT_SECRET;

    return NextResponse.json({
      facebookAppId,
      facebookAppSecret,
    });
  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}