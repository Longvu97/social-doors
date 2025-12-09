import { AWS_REGION } from "@/const/settings";
import { S3Client } from "@aws-sdk/client-s3";

type CredentialsType = {
  accessKeyId: string,
  expiration: string,
  secretAccessKey: string,
  sessionToken: string,
};

function s3ClientFE(creds: CredentialsType) {
  return new S3Client({
    region: AWS_REGION,
    credentials: {
      accessKeyId: creds.accessKeyId,
      secretAccessKey: creds.secretAccessKey,
      sessionToken: creds.sessionToken,
      expiration: creds.expiration ? new Date(creds.expiration) : undefined,
    },
  });
}

const s3Client = new S3Client({ region: AWS_REGION });

export { s3Client, s3ClientFE };
