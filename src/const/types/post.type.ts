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

type ConnectorPostStatusTypes = 'failed' | 'processing' | 'successed';
type ConnectorPostType = {
  id: string;
  status: ConnectorPostStatusTypes;
};

type SupportedImageTypes = 'image/png' | 'image/jpeg';

type SupportedVideoTypes =
  | 'video/mov'
  | 'video/mpeg'
  | 'video/mp4'
  | 'video/mpg'
  | 'video/avi'
  | 'video/wmv'
  | 'video/mpegps'
  | 'video/flv';

type SupportedFileTypes = SupportedImageTypes & SupportedVideoTypes;

export type PostFileType = {
  name: string;
  size: number;
  type: SupportedFileTypes;
};

export type PostType = {
  connectors: ConnectorPostType[];
  description: string;
  customDescriptions: CustomDescriptionType | undefined;
  scheduleTime?: string;
  isSchedule: boolean,
  files: PostFileType[];
  uploadId?: string;
  userId: string;
}