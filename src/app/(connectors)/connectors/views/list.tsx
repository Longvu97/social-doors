'use client';

import { Suspense } from 'react';
import { Space, Table } from 'antd';
import type { TableProps } from 'antd';
import { EditOutlined, ExportOutlined, FacebookFilled } from '@ant-design/icons';

import AvatarConnector from '@/components/AvatarConnector';
import { ConnectorType } from '@/const/types/connector.type';
import ButtonModal from '@/components/Button/Modal';

import ConnectorForm from '../Forms/ConnectorForm';

type ConnectorListProps = {
  data: ConnectorType[];
  loading?: boolean;
  settings: Record<string, string>;
};

export default function ConnectorList({
  data = [],
  loading = false,
  settings
}: ConnectorListProps) {
    const columns: TableProps<ConnectorType>['columns'] = [
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        render: (_, record) => {
          return (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <AvatarConnector
                icon={<FacebookFilled />}
                connector={record}
              />
              <a
                href={`https://www.facebook.com/profile.php?id=${record.platformId}`}
                data-test-id="name"
                style={{ marginLeft: 20, color: 'black' }}
                target="_blank"
                rel="noopener noreferrer"
              >
                {record.name}
                {' '}
                <ExportOutlined />
              </a>
            </div>
          )
        }
      }, {
        title: 'Status',
        dataIndex: 'status',
        key: 'status',
      }, {
        title: 'Action',
        key: 'action',
        render: (_, record) => (
          <Space size="middle">
            <ButtonModal
              label={(<EditOutlined />)}
              content={(
                <Suspense fallback={<div>Loading...</div>}>
                  <ConnectorForm
                    subtype={record.subtype}
                    connector={record}
                    settings={settings}
                  />
                </Suspense>
              )}
              title={`Add ${record.subtype}`}
            />
          </Space>
        ),
      },
    ];
 
  return (
    <Table<ConnectorType>
      style={{ width: '100%' }}
      columns={columns}
      dataSource={data}
      rowKey='id'
      loading={loading}
      scroll={{ y: 650 }}
    />
  );
}
