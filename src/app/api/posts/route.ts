import { NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from '@aws-sdk/client-s3';

import Entity from '@/lib/modals/entity';
import dbConnect from '@/lib/MongodbConnection';
import { requireAuthAPI } from '@/lib/auth-utils';
import s3Client from '@/lib/aws/s3Server';

import { BUCKET_NAME, ONE_HOUR, SUPPORT_TYPES } from '@/const/settings';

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

    await Promise.all(posts.map(async (post) => {
      const getPreviewUrl = async (key: string) => {
        const command = new GetObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
        });

        return getSignedUrl(s3Client, command, { expiresIn: ONE_HOUR });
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
