import Entity from '@/app/lib/modals/entity';
import dbConnect from '@/app/lib/MongodbConnection';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    /*
    TODO: get user and use userId to fetch connector
    const user = ...
    */
    await dbConnect();
    // TODO: update userId later
    let connectors = await Entity.find(
      { userId: 'longvu123', type: 'connector' },
    )
      .sort({ createdAt: -1 })
      .lean();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    connectors = connectors.map((conn: any) => {
      const { _id, credentials, ...rest } = conn;
      return { ...rest, id: _id?.toString?.() || String(_id), socialId: credentials.userId };
    });

    return NextResponse.json(connectors);
  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}
