import Link from 'next/link';
import { AppstoreOutlined, ApiOutlined, YoutubeOutlined, CloudUploadOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { ConnectorPostStatusTypes, SubtypePostTypes } from './types/post.type';
import { SubtypeType } from './types/connector.type';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const BASE_FACEBOOK_URL = 'https://graph.facebook.com';
export const FACEBOOK_API_VERSION = 'v24.0';

export const FACEBOOK_URL = `${BASE_FACEBOOK_URL}/${FACEBOOK_API_VERSION}`;

export const ENV = process.env.ENV || 'dev';

export const AWS_REGION = process.env.AWS_REGION;

export const AWS_ACCOUNT_ID = process.env.AWS_ACCOUNT_ID;

export const SOURCE_MAIL = 'levan.longvu512@gmail.com';

export const PUBLISH_QUEUES: Record<SubtypeType, string> = {
  facebook: `https://sqs.${AWS_REGION}.amazonaws.com/${AWS_ACCOUNT_ID}/social-doors-facebook-publish-${ENV}.fifo`,
  threads: '',
};

export const ONE_HOUR = 3600;

export const BUCKET_NAME = `social-doors-post-${ENV}`;

export const EVENT_SCHEDULER = `arn:aws:events:${AWS_REGION}:${AWS_ACCOUNT_ID}:event-bus/social-doors-event-bus-${ENV}`
export const EVENT_SCHEDULER_ROLE = `arn:aws:iam::${AWS_ACCOUNT_ID}:role/social-doors-event-scheduler-role-${ENV}`

type BaseSidebarItem = {
  key: string;
  label: React.ReactNode;
  icon?: string | React.ReactNode;
};

type SidebarItem = BaseSidebarItem & {
  children?: BaseSidebarItem[],
};

export const SIDEBAR: SidebarItem[] = [
  {
    key: '/posts/create',
    icon: <PlusCircleOutlined />,
    label: 'Create',
    children: [{
      key: '/posts/create/post',
      icon: <CloudUploadOutlined />,
      label: <Link href='/posts/create/post'>Post</Link>
    }, {
      key: '/posts/create/video',
      icon: <YoutubeOutlined />,
      label: <Link href='/posts/create/video'>Video & Reel</Link>
    }],
  },{
    key: '/posts',
    icon: <AppstoreOutlined />,
    label: <Link href='/posts'>Posts</Link>
  }, {
    key: '/connectors',
    icon: <ApiOutlined />,
    label: <Link href='/connectors'>Connectors</Link>
  },
];

export const CONNECTOR_STATUSES = {
  AUTHORIZED: 'Authorized',
  UNAUTHORIZED: 'UnAuthorized',
};

export const SUPPORT_SUBTYPES = {
  FACEBOOK: 'facebook',
  THREADS: 'threads',
};

export const SUPPORT_TYPES = {
  CONNECTOR: 'connector',
  POST: 'post',
  USER: 'user',
};

export const CONNECTOR_POST_STATUS: Record<string, ConnectorPostStatusTypes> = {
  FAILED: 'failed',
  PROCCESSING: 'processing',
  DONE: 'done',
};

export const POST_SUBTYPES: Record<string, SubtypePostTypes> = {
  POST: 'post',
  VIDEO: 'video',
};

export const MAX_FILES_BY_POST_SUBTYPE: Record<SubtypePostTypes, { maxFiles: number, accept: string}> = {
  post: {
    maxFiles: 10,
    accept: 'image/*'
  },
  video: {
    maxFiles: 1,
    accept: 'video/*'
  },
};

export const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
