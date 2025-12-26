import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from '@aws-sdk/client-s3';

import { requireAuthAPI } from '@/lib/auth-utils';
import dbConnect from '@/lib/MongodbConnection';
import Entity from '@/lib/modals/entity';
import s3Client from '@/lib/aws/s3Server';

import { PostType } from '@/const/types/post.type';
import { BUCKET_NAME, ONE_HOUR } from '@/const/settings';

export async function GET(_: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    await dbConnect();

    const auth = await requireAuthAPI();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const userId = auth.session?.user?.id;

    const postDoc = await Entity.findOne({
      _id: new Types.ObjectId(id),
      userId: new Types.ObjectId(userId),
    }).lean();

    const post: PostType | null = postDoc as PostType | null;

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (post.files.length) {
      await Promise.all(
        post.files.map(async (file) => {
          const { name } = file;
          const filename = `${userId}/${post.uploadId}/${name}`;

          const command = new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: filename,
          });

          const s3url = await getSignedUrl(
            s3Client,
            command,
            { expiresIn: ONE_HOUR }
          );
          file.url = s3url;
        })
      );
    }

    if (post.previewFile) {
      const filename = `${userId}/${post.uploadId}/${post.previewFile}`;

      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: filename,
      });

      const s3url = await getSignedUrl(s3Client, command, { expiresIn: ONE_HOUR });
      post.previewFile = s3url;
    }

    const connectorIds = Object.keys(post.connectors).map(
      (connId) => new Types.ObjectId(connId)
    );

    const connectors = await Entity.find(
      {
        _id: { $in: connectorIds },
        userId: new Types.ObjectId(userId),
      },
      { status: 0, accessToken: 0 }
    ).lean();

    if (!connectors.length) {
      return NextResponse.json({ error: 'Connectors not found' }, { status: 404 });
    }

    const postConnectors = [];

    for (const [connId, data] of Object.entries(post.connectors)) {
      const conn = connectors.find((conn) => {
        if (!conn._id) {
          return false;
        }

        const id =
          typeof conn._id === 'object' && 'toString' in conn._id
            ? (conn._id as { toString(): string }).toString()
            : String(conn._id);

        return id === connId;
      });

      if (!conn) {
        return NextResponse.json({ error: 'Connector not found' }, { status: 404 });
      }

      delete conn._id;

      postConnectors.push({
        ...data,
        ...(conn || {}),
        id: connId,
      });
    }

    return NextResponse.json({
      ...post,
      connectors: postConnectors,
    });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ error: `Error: ${err}` }, { status: 500 });
  }
}
