import { Types } from 'mongoose';

export type SubtypeType = 'facebook' | 'threads';
export type ConnectorTypeType = 'connector' | 'post';
export type ConnectorStatusType = 'Authorized' | 'UnAuthorized';

export type BaseConnectorType = {
  id: string;
  type: ConnectorTypeType;
  subtype: SubtypeType;
  name: string;
  status: ConnectorStatusType;
  avatar?: string;
  platformId: string;
  userId: Types.ObjectId | string;
};

type FacebookConnectorType = BaseConnectorType & {
  accessToken: string;
};

export type ConnectorType = FacebookConnectorType;

type FacebookCredentialType = {
  access_token: string;
  id: string;
  name: string;
}

export type CredentialType = FacebookCredentialType;
