import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { NextResponse } from 'next/server';

import { isWeddingAdmin } from '@/api/weddingAccount';
import { createS3Client, signS3Url } from '@/utils/s3Server';

export const dynamic = 'force-dynamic';

// The bucket holds other things too, so there is always a prefix
const DEFAULT_PREFIX = 'iCloud Photos/';

export async function GET(): Promise<Response> {
  if (!(await isWeddingAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const bucketName = process.env.AWS_S3_BUCKET_NAME;
  if (!bucketName) return NextResponse.json({ error: 'S3 bucket not configured' }, { status: 500 });

  try {
    const client = createS3Client();
    const listed = await client.send(
      new ListObjectsV2Command({ Bucket: bucketName, Prefix: process.env.AWS_S3_IMAGE_PREFIX || DEFAULT_PREFIX })
    );
    const keys = (listed.Contents ?? []).flatMap(({ Key }) =>
      Key && /\.(jpg|jpeg|png|gif|webp)$/i.test(Key) ? [Key] : []
    );
    const images = await Promise.all(keys.map(key => signS3Url(client, bucketName, key)));

    return NextResponse.json({ images }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Error fetching S3 images:', error);
    return NextResponse.json({ error: 'Failed to fetch images from S3' }, { status: 500 });
  }
}
