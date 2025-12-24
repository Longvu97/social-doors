import { SubtypeType } from "./connector.type"

export type SelectDescriptionBySubtypeType = {
  value: SubtypeType | 'all';
  label: React.ReactNode | string;
};

export type SelectDescriptionByConnectorType = {
  value: string;
  label: React.ReactNode | string;
};

export type CustomDescriptionType = Record<SubtypeType | string, string>;

export type ConnectorPostStatusTypes = 'failed' | 'processing' | 'successed';
export type ConnectorPostType = {
  status: ConnectorPostStatusTypes;
  platformId: string;
  postPlatformId?: string;
  subtype: SubtypeType
};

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
}

export type PostType = {
  _id?: string;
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
};

export type PostConnectorMapType = Record<string, ConnectorPostType>;

export type SubtypePostTypes = 'post' | 'video';
