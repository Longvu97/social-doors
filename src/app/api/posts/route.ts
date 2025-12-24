import { NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from '@aws-sdk/client-s3';

import Entity from '@/lib/modals/entity';
import dbConnect from '@/lib/MongodbConnection';
import { BUCKET_NAME, SUPPORT_TYPES } from '@/const/settings';
import { requireAuthAPI } from '@/lib/auth-utils';
import s3Client from '@/lib/aws/s3Server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const auth = await requireAuthAPI();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const userId = auth.session?.user.id;

    const pageParam = searchParams.get('page');
    const limitParam = searchParams.get('limit');

    const page = pageParam ? Number.parseInt(pageParam) : 0;
    const limit = limitParam ? Number.parseInt(limitParam) : 10;

    const offset = page * limit;

    await dbConnect();
    const posts = await Entity.find({ userId: new Types.ObjectId(userId), type: SUPPORT_TYPES.POST })
      .sort({ createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .lean();

    if (!posts.length) {
      return NextResponse.json([]);
    }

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

    await Promise.all(posts.map(async (post) => {
      const getPreviewUrl = async (key: string) => {
        const command = new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
        });

        return getSignedUrl(s3Client, command, { expiresIn: 3600 });
      };

      if (post.previewFile) {
        const key = `${userId}/${post.uploadId}/${post.previewFile}`;
        post.previewFile = await getPreviewUrl(key);
      }
    }));

    return NextResponse.json(posts);
  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}
