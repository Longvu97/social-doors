import { NextResponse } from "next/server";

import dbConnect from "@/lib/MongodbConnection";
import Entity from "@/lib/modals/entity";
import dayjsClient from "@/lib/dayjs";
import { hashCode } from "@/lib/generateVerificationCode";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { email, code } = await req.json();
    const user = await Entity.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    if (dayjsClient(user.verificationExpiresAt).isBefore(dayjsClient())) {
      return NextResponse.json({ error: 'Code expired' }, { status: 400 });
    }

    const isValid = hashCode(code) === user.codeHash;

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 400 });
    }

    await Entity.updateOne({ email }, { verified: true });
    
    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.error('Error signing up:', error);
    return NextResponse.json(
      { error: 'Failed to sign up' },
      { status: 500 }
    );
  }
}
