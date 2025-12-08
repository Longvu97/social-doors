import stsClient from '@/app/lib/stsClient';
import { ENV } from '@/const/settings';
import { AssumeRoleCommand } from '@aws-sdk/client-sts';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  if (!userId) {
    throw new Error('userId not found');
  }

  try {
    const bucketArn = `arn:aws:s3:::social-doors-post-${ENV}`;
    const userPrefixArn = `${bucketArn}/${userId}`;
    const policy = {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Action: [
            's3:GetObject',
            's3:GetObjectAcl',
            's3:PutObject',
            's3:PutObjectAcl',
          ],
          Resource: [
            userPrefixArn,
            `${userPrefixArn}/*`,
          ],
        },
      ],
    };

    const params = {
      Policy: JSON.stringify(policy),
      RoleArn: `arn:aws:iam::711387113289:role/social-doors-upload-role-${ENV}`,
      RoleSessionName: userId,
    };

    const creds = await stsClient.send(new AssumeRoleCommand(params));
    if (!creds?.Credentials) {
      console.log('getCreds', 'params', params);
      throw new Error('Get Creds Error');
    }

    console.log({ creds: creds.Credentials });
    

    return NextResponse.json({
      accessKeyId: creds.Credentials.AccessKeyId,
      expiration: creds.Credentials.Expiration,
      secretAccessKey: creds.Credentials.SecretAccessKey,
      sessionToken: creds.Credentials.SessionToken,
    });
  } catch (err) {
    console.log(err);
    return new NextResponse(`Error response ${err}`);
  }
}
