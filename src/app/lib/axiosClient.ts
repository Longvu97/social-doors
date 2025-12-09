import axios from 'axios';
import axiosRetry from 'axios-retry';

const axiosClient = axios.create();

axiosRetry(axiosClient, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
});

export default axiosClient;
