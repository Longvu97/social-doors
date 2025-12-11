import Link from 'next/link';
import { AppstoreOutlined, ApiOutlined, UploadOutlined } from '@ant-design/icons';
import { ConnectorPostStatusTypes } from './types/post.type';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const BASE_FACEBOOK_URL = 'https://graph.facebook.com';
export const FACEBOOK_API_VERSION = 'v24.0';

export const FACEBOOK_URL = `${BASE_FACEBOOK_URL}/${FACEBOOK_API_VERSION}`;

export const ENV = process.env.ENV || 'dev';

export const AWS_REGION = process.env.AWS_REGION;

type BaseSidebarItem = {
  key: string;
  label: React.ReactNode;
  icon?: string | React.ReactNode;
};

type SidebarItem = BaseSidebarItem & {
  children?: BaseSidebarItem,
};

export const SIDEBAR: SidebarItem[] = [
  {
    key: '/posts/create',
    icon: <UploadOutlined />,
    label: <Link href='/posts/create'>Create Post</Link>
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
};

export const CONNECTOR_POST_STATUS: Record<string, ConnectorPostStatusTypes> = {
  FAILED: 'failed',
  PROCCESSING: 'processing',
  SUCCESSED: 'successed',
};

