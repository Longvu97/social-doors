import { AWS_REGION } from '@/const/settings';
import { SQSClient } from '@aws-sdk/client-sqs';

const sqsClient = new SQSClient({
  region: AWS_REGION,
});

export default sqsClient;
