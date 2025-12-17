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
    let connectors = await Entity
      .find({
        userId: new Types.ObjectId(userId),
        type: SUPPORT_TYPES.CONNECTOR,
      }, { accessToken: 0 })
      .sort({ createdAt: -1 })
      .lean();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    connectors = connectors.map((conn: any) => {
      const { _id, ...rest } = conn;
      return { ...rest, id: _id.toString() };
    });

    return NextResponse.json(connectors);

  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}
