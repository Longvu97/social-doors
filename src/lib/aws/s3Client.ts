import { AWS_REGION } from "@/const/settings";
import { S3Client } from "@aws-sdk/client-s3";

type CredentialsType = {
  accessKeyId: string,
  expiration: string,
  secretAccessKey: string,
  sessionToken: string,
};

export function s3Client(creds: CredentialsType) {
  return new S3Client({
    region: AWS_REGION || 'ap-southeast-1',
    credentials: {
      accessKeyId: creds.accessKeyId,
      secretAccessKey: creds.secretAccessKey,
      sessionToken: creds.sessionToken,
      expiration: creds.expiration ? new Date(creds.expiration) : undefined,
    },
    requestChecksumCalculation: 'WHEN_REQUIRED',
  });
}

