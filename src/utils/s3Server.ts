import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const HOUR_MS = 60 * 60 * 1000;

export const createS3Client = () =>
  new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
    }
  });

/** A link good for 1 to 2 hours. Signed on the hour, so repeat visits get the same URL and hit the browser cache. */
export const signS3Url = (client: S3Client, bucket: string, key: string): Promise<string> =>
  getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), {
    expiresIn: 2 * 3600,
    signingDate: new Date(Math.floor(Date.now() / HOUR_MS) * HOUR_MS)
  });
