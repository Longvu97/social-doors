import { BaseConnectorType, ConnectorStatusType, SubtypeType } from "./connector.type"

export type SelectDescriptionBySubtypeType = {
  value: SubtypeType | 'all';
  label: React.ReactNode | string;
};

export type SelectDescriptionByConnectorType = {
  value: string;
  label: React.ReactNode | string;
};

export type CustomDescriptionType = Record<SubtypeType | string, string>;

export type ConnectorPostStatusTypes = 'failed' | 'processing' | 'done';
export type ConnectorPostType = {
  status: ConnectorPostStatusTypes;
  platformId: string;
  platformPostId?: string;
  subtype: SubtypeType
  error?: string;
};

export type ConnectorPostDetailType = ConnectorPostType & Omit<BaseConnectorType, 'status'>;

// type SupportedImageTypes = 'image/png' | 'image/jpeg';

// type SupportedVideoTypes =
//   | 'video/mov'
//   | 'video/mpeg'
//   | 'video/mp4'
//   | 'video/mpg'
//   | 'video/avi'
//   | 'video/wmv'
//   | 'video/mpegps'
//   | 'video/flv';

export type SupportedFileTypes = 'image' | 'video';

export type PostFileType = {
  name: string;
  type: string | ''
  size?: number;
  url?: string;
}

export type PostType = {
  _id?: string;
  type: string;
  connectors: PostConnectorMapType;
  description: string;
  customDescriptions?: CustomDescriptionType | undefined;
  scheduleTime?: number;
  isSchedule: boolean,
  files: PostFileType[];
  uploadId?: string;
  userId: string;
  subtype: SubtypePostTypes;
  previewFile?: string;
  comments: { content: string }[];
};

export type PostDetailType = Omit<PostType, 'connectors'> & {
  connectors: ConnectorPostDetailType[]
};

export type PostConnectorMapType = Record<string, ConnectorPostType>;

export type SubtypePostTypes = 'post' | 'video';
