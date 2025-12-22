import { NextResponse } from "next/server";
import bcrypt from 'bcrypt';

import dbConnect from "@/lib/MongodbConnection";
import Entity from "@/lib/modals/entity";
import dayjsClient from "@/lib/dayjs";
import { sendMail } from "@/lib/sendMail";
import { generateVerificationCode, hashCode } from "@/lib/generateVerificationCode";

import { REGEX_EMAIL, SUPPORT_TYPES } from "@/const/settings";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { email, username, password, confirmPassword } = await req.json();
    const user = await Entity.findOne({ email });
    if (user) {
      return NextResponse.json(
        { error: 'User existed' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'The password does not match the confirm password' },
        { status: 400 }
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);
    if (!REGEX_EMAIL.test(email)) {
      return NextResponse.json(
        { error: 'Email is invalid' },
        { status: 400 }
      );
    }

    const code = generateVerificationCode();
    const codeHash = hashCode(code);

    const newUser = new Entity({
      type: SUPPORT_TYPES.USER,
      email: email.trim(),
      username,
      password: hashPassword,
      codeHash,
      verificationExpiresAt: dayjsClient().add(10, 'minute').toDate(),
      verified: false,
    });

    await newUser.save();

    await sendMail(email, 'confirm', { code });
    
    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.error('Error signing up:', error);
    return NextResponse.json(
      { error: 'Failed to sign up' },
      { status: 500 }
    );
  }
}
