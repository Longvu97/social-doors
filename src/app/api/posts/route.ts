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

    // Extract all connector IDs from all posts' connectors and flatten them into a single array
    const connectorIds = Array.from(
      new Set(
        posts.flatMap(post =>
          post.connectors ? Object.keys(post.connectors) : []
        )
      )
    ).map((id) => new Types.ObjectId(id));

    const connectors = await Entity.find(({ _id: { $in: connectorIds }}));
    for (const post of posts) {
      for (const [key, value] of Object.entries(post.connectors)) {
        const conn = connectors.find(({ _id }) => key === _id.toString());
        post.connectors[key] = Object.assign(
          {},
          typeof value === 'object' && value !== null ? value : {},
          {
            subtype: conn?.subtype,
            avatar: conn?.avatar,
            name: conn?.name,
          }
        );
      }
    }

    return NextResponse.json(posts);
  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}
