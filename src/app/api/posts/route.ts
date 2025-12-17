import { NextResponse } from 'next/server';

import Entity from '@/lib/modals/entity';
import dbConnect from '@/lib/MongodbConnection';
import { SUPPORT_TYPES } from '@/const/settings';
import { requireAuthAPI } from '@/lib/auth-utils';
import { Types } from 'mongoose';

export async function GET() {
  try {
    const auth = await requireAuthAPI();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const userId = auth.session?.user.id;

    await dbConnect();
    const posts = await Entity.find({ userId: new Types.ObjectId(userId), type: SUPPORT_TYPES.POST })
      .sort({ createdAt: -1 })
      .lean();
    
    return NextResponse.json(posts);
  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}
