import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc);

const dayjsClient = dayjs;

export default dayjsClient;
