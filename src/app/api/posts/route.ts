import { NextResponse } from 'next/server';

import Entity from '@/app/lib/modals/entity';
import dbConnect from '@/app/lib/MongodbConnection';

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

export async function POST(req: Request) {
  try {
    await dbConnect();

    const formData = await req.formData();
    const description = formData.get('description') as string;
    const files = formData.getAll('files') as File[];

    // Process files - convert to base64 or store file info
    // For now, we'll store file metadata (name, size, type)
    // In production, you'd want to upload files to cloud storage (S3, Cloudinary, etc.)
    const fileData = files.map((file) => ({
      name: file.name,
      size: file.size,
      type: file.type,
      // In production, store the actual file URL after uploading to storage
      // url: uploadedFileUrl
    }));

    const post = await Entity.create({
      type: 'post',
      userId: 'longvu123', // TODO: get from authenticated user
      description,
      files: fileData,
    });

    return NextResponse.json(post, { status: 201 });
  } catch (err) {
    console.error('Error creating post:', err);
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    );
  }
}
