'use client'

import { Suspense, useState, useEffect } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Row, Col, Dropdown, Button } from 'antd';

import ButtonModal from '../../../components/Button/Modal';
import { CONNECTORS } from '../const';
import ConnectorForm from '../Forms/ConnectorForm';
import ConnectorList from './list';
import Image from 'next/image';
import { ConnectorType } from '@/const/settings';

export default function ConnectorView() {
  const [data, setData] = useState<ConnectorType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConnectors = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/connectors');
      if (response.ok) {
        const connectors: ConnectorType[] = await response.json();

        console.log({ connectors });
        

        setData(connectors);
      }
    } catch (error) {
      console.error('Failed to fetch connectors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnectors();

    const handleConnectorSaved = () => {
      fetchConnectors();
    };

    window.addEventListener('connector-saved', handleConnectorSaved);
    return () => {
      window.removeEventListener('connector-saved', handleConnectorSaved);
    };
  }, []);

  const listConnector = Object.values(CONNECTORS).map((conn) => ({
    key: conn.key,
    label: (
      <ButtonModal
        label={(
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Image src={conn.iconImage} alt='Connector icon' width={20} height={20} style={{ display: 'block', marginBottom: 4, marginRight: 10 }}/>
            <span style={{ textAlign: 'center', fontSize: 14 }}>{conn.name}</span>
          </div>
        )}
        content={(
          <Suspense fallback={<div>Loading...</div>}>
            <ConnectorForm subtype={conn.key} />
          </Suspense>
        )}
        title={`Add ${conn.name}`}
      />
    )
  }));

  return (
    <>
      <Row gutter={16} justify="space-between" style={{ marginBottom: 20 }}>
        <Col style={{ marginTop: 20 }}>
          <Dropdown menu={{ items: listConnector }} trigger={['click']}>
            <Button type="primary" icon={<PlusOutlined />}>
              New Connector
            </Button>
          </Dropdown>
        </Col>
      </Row>
      <Row>
        <ConnectorList data={data} loading={loading}/>
      </Row>
    </>
  )
}
