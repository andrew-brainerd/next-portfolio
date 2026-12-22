import { NextResponse } from 'next/server';

import { isWeddingAdmin } from '@/api/weddingAccount';
import { createS3Client, signS3Url } from '@/utils/s3Server';

export const dynamic = 'force-dynamic';

const MUSIC_KEY = 'audio/something.aac';

export async function GET(): Promise<Response> {
  if (!(await isWeddingAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const bucketName = process.env.AWS_S3_BUCKET_NAME;
  if (!bucketName) return NextResponse.json({ error: 'S3 bucket not configured' }, { status: 500 });

  try {
    return NextResponse.json({ url: await signS3Url(createS3Client(), bucketName, MUSIC_KEY) });
  } catch (error) {
    console.error('Error fetching S3 music file:', error);
    return NextResponse.json({ error: 'Failed to fetch music file from S3' }, { status: 500 });
  }
}
