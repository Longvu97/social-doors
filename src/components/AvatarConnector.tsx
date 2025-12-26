'use client';

import { Avatar, Badge } from 'antd';
import React from 'react';

import { ConnectorType } from '@/const/types/connector.type';
import { ConnectorPostDetailType } from '@/const/types/post.type';

type AvatarConnectorProps = {
  icon: React.ReactNode | string;
  isSelected?: boolean;
  onSelectedConnector?: (connector: ConnectorType | ConnectorPostDetailType) => void;
  connector: ConnectorType | ConnectorPostDetailType;
};

export default function AvatarConnector({
  icon,
  isSelected = false,
  onSelectedConnector = () => {},
  connector,
}: AvatarConnectorProps) {
  return (
    <Badge
      count={icon}
      offset={[-6, 12]}
      onClick={() => onSelectedConnector(connector)}
      style={{
        borderRadius: 10,
        border: '2px solid #ffff',
        background: 'white',
      }}
    >
      <Avatar
        src={connector.avatar}
        alt={connector.name}
        size={64}
        style={{
          outline: isSelected ? '4px solid #FFAC1C' : '',
          outlineOffset: isSelected ? '1px' : '',
          height: 60,
          width: 60,
        }}
      />
    </Badge>
  ) 
}
