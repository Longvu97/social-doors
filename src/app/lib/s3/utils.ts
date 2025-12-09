import { ENV } from "@/const/settings";
import { GetObjectCommand, GetObjectOutput, PutObjectCommand, PutObjectCommandInput, S3Client } from "@aws-sdk/client-s3";
import { buffer } from "node:stream/consumers";
import { s3Client } from '../../lib/s3/s3Client'

export async function uploadFile(s3: S3Client, params: PutObjectCommandInput) {
  return await s3.send(new PutObjectCommand(params));
}

export async function getFileToBase64(filename: string) {
  const command = new GetObjectCommand({ Bucket: `social-doors-post-${ENV}`, Key: filename });
  const response: GetObjectOutput = await s3Client.send(command);
  if (!response.Body) {
    throw new Error("No response body received from S3");
  }

  const responseBuffer = await buffer(response.Body as NodeJS.ReadableStream | AsyncIterable<any>);

  return responseBuffer.toString('base64');
}