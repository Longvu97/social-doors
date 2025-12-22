import { AWS_REGION } from '@/const/settings';
import { SESClient } from '@aws-sdk/client-ses';

const sesClient = new SESClient({
  region: AWS_REGION,
});

export default sesClient;
