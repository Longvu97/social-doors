import Link from 'next/link';
import { AppstoreOutlined, ApiOutlined, UploadOutlined } from '@ant-design/icons';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const FACEBOOK_URL = 'https://graph.facebook.com';
export const FACEBOOK_API_VERSION = 'v24.0';

export const ENV = process.env.ENV || 'dev';

export type SUPPORT_CONNECTOR = 'facebook' | 'threads';

export const AWS_REGION = process.env.AWS_REGION;

export const SUPPORT_IMAGES = [
  'image/png',
  'image/jpeg',
];

export const SUPPORT_VIDEOS = [
  'video/mov',
  'video/mpeg',
  'video/mp4',
  'video/mpg',
  'video/avi',
  'video/wmv',
  'video/mpegps',
  'video/flv',
];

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

export type ConnectorType = {
  id: string;
  name: string;
  status: string;
  type: string;
  subtype: SUPPORT_CONNECTOR;
  avatar?: string;
  socialId?: string; 
};

export const CONNECTOR_STATUSES = {
  AUTHORIZED: 'Authorized',
  UNAUTHORIZED: 'UnAuthorized',
};


