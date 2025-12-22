import { NextResponse } from "next/server";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import Entity from "@/lib/modals/entity";
import dbConnect from "@/lib/MongodbConnection";
import { UserType } from "@/const/types/user.type";

const THIRTY_DAYS = 60 * 60 * 24 * 30;
const AN_HOURS = 60 * 60;

function createToken(
  data: { id: string, email: string },
  options?: jwt.SignOptions
) {
  const expiresIn = options?.expiresIn || AN_HOURS;
  const signOptions: jwt.SignOptions = {
    algorithm: 'HS256',
    expiresIn
  };

  return jwt.sign(
    data,
    process.env.JWT_SECRET as string,
    signOptions,
  );
}

export async function POST(req: Request) {
  try {
    await dbConnect();

    const { email, password, remember } = await req.json();
    const user = await Entity.findOne({ email }) as UserType & { _id: string } | null;
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 400 }
      );
    }

    if (!user.verified) {
      return NextResponse.json(
        { error: 'Please verify your email before signing in.' },
        { status: 400 }
      );
    }

    const isPassword = bcrypt.compareSync(password, user.password);
    if (!isPassword) {
      return NextResponse.json(
        { error: 'Password is wrong' },
        { status: 400 }
      );
    }

    const data = {
      id: user._id.toString(),
      email: user.email,
    };

    const isRemember = remember === 'true';

    const accessToken = createToken(data);
    const refreshToken = createToken(data, { expiresIn: THIRTY_DAYS });
    const expiresIn = AN_HOURS;

    if (isRemember) {
      await Entity.findByIdAndUpdate(user._id, {
        $set: {
          refreshToken,
        }});
    }

    return NextResponse.json({
      id: user._id,
      username: user.username,
      image: user?.image || null,
      accessToken,
      refreshToken: isRemember ? refreshToken : null,
      expiresIn,
      email: user.email,
    });
  } catch (error) {
    console.error('Error signing in:', error);
    return NextResponse.json(
      { error: 'Failed to sign in' },
      { status: 500 }
    );
  }
}
