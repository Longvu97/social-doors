import { AWS_REGION } from '@/const/settings';
import { STSClient } from '@aws-sdk/client-sts';

const stsClient = new STSClient({
  region: AWS_REGION,
});

export default stsClient;
