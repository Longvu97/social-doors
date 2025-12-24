import { AWS_REGION } from '@/const/settings';
import { S3Client } from '@aws-sdk/client-s3';

const s3Client = new S3Client({
  region: AWS_REGION,
});

export default s3Client;
