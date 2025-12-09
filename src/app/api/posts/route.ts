import Entity from '@/app/lib/modals/entity';
import dbConnect from '@/app/lib/MongodbConnection';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    /*
    TODO: get user and use userId to fetch post
    const user = ...
    */
    await dbConnect();
    // TODO: update userId later
    const posts = await Entity.find({ userId: 'longvu123', type: 'post' })
      .sort({ createdAt: -1 })
      .lean();
    
    return NextResponse.json(posts);
  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}
