import { AWS_REGION } from '@/const/settings';
import { SchedulerClient } from '@aws-sdk/client-scheduler';

const schedulerClient = new SchedulerClient({
  region: AWS_REGION,
});

export default schedulerClient;
