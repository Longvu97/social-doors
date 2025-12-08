'use client';

import { Button, Form, Input, Row, Space, message, Modal } from 'antd';
import FacebookForm from './FacebookForm';
import { useState, useEffect } from 'react';
import { fbLogin, initFacebookSDK } from '@/app/services/facebook';
// import { threadsLogin } from '@/app/services/threads';
import { ConnectorType, SUPPORT_CONNECTOR } from '@/const/settings';
import { ConnectorCredentials, mutateConnector, removeConnector } from '@/actions/connectors';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { getAvatar } from '../utils';

type ConnectorFormProps = {
  subtype: SUPPORT_CONNECTOR;
  connector?: ConnectorType;
};

const NONAME_SUBTYPE = ['facebook'];

export default function ConnectorForm({
  subtype,
  connector,
}: ConnectorFormProps) {
  let saveButton: React.ReactNode | undefined;
  const [modal, contextHolder] = Modal.useModal();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saveAndReauthLoading, setSaveAndReauthLoading] = useState(false);
  const [isSDKReady, setIsSDKReady] = useState(false);

  useEffect(() => {
    if (subtype === 'facebook') {
      initFacebookSDK()
        .then(() => {
          setIsSDKReady(true);
          console.log('Facebook SDK initialized');
        })
        .catch((error: Error) => {
          console.error('Failed to initialize Facebook SDK:', error);
        });
    }
  }, [subtype]);

  useEffect(() => {
    form.setFieldsValue(connector);
  }, [connector, form]);

  async function authFB() {
    if (!isSDKReady) {
      await initFacebookSDK();
      setIsSDKReady(true);
    }
  
    setSaveAndReauthLoading(true);
    try {      
      const response = await fbLogin();
      
      if (response?.pages?.length) {
        console.log('Form response:', response);

        return response.pages || [];
      }
    } catch (error) {
      console.error('Facebook login error:', error);
      throw error;
    } finally {
      setSaveAndReauthLoading(false);
    }
  }

  // async function authThreads() {
  //   setSaveAndReauthLoading(true);
  //   try {
  //     const response = await threadsLogin();
      
  //     if (response?.accessToken) {
  //       console.log('Threads auth response:', response);
        
  //       // Return credentials in a format similar to Facebook pages
  //       return {
  //         accessToken: response.accessToken,
  //         userId: response.userId,
  //         userName: response.userName,
  //       };
  //     }
  //     throw new Error('Failed to get access token from Threads');
  //   } catch (error) {
  //     console.error('Threads login error:', error);
  //     throw error;
  //   } finally {
  //     setSaveAndReauthLoading(false);
  //   }
  // }

  const onFinish = async ({ reauth }: { reauth: boolean }) => {
    try {
      if (reauth) {
        setSaveAndReauthLoading(true);
      } else {
        setLoading(true);
      }

      const values = await form.validateFields();
      const payload = { ...connector, ...values, subtype, type: 'connector', userId: 'longvu123' };

      let credentials: ConnectorCredentials[] | ConnectorCredentials | undefined;

      if (subtype === 'facebook' && (!connector?.id || reauth)) {
        const fbCreds = await authFB();
        if (!fbCreds) {
          throw new Error('No Facebook credentials obtained.');
        }

        credentials = fbCreds;
      }

      if (credentials) {
        credentials = await getAvatar(subtype, credentials);
      }

      await mutateConnector({ ...payload, credentials });

      message.success('Connector created successfully!');
      form.resetFields();
      
      window.dispatchEvent(new CustomEvent('connector-saved'));
    } catch (error) {
      console.log({ error });
      message.error('Failed to create connector. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  async function deleteConnector() {
    try {
      if (!connector) {
        throw new Error('Connector not found');
      }

      await removeConnector(connector.id);

      window.dispatchEvent(new CustomEvent('connector-saved'));

      message.success('Deleted');
    } catch (error) {
      console.log('error', error);
      
      message.success('Error');
    }
  }

  const onDeleteConnector = () => {
    modal.confirm({
      title: 'Are you sure to delete this connector?',
      icon: <ExclamationCircleOutlined />,
      content: 'This will delete itself and all data relating to it permanently.',
      onOk() {
        return deleteConnector();
      },
      autoFocusButton: 'cancel',
    });
  };

  if (connector?.id) {
    if (subtype === 'facebook') {  
      saveButton = (
        <>
          <FacebookForm
            onFinish={onFinish}
            saveAndReauthLoading={saveAndReauthLoading}
            title='Save & Re-authorise'
          />
        </>
      )
    }
  } else {
    const titleSaveButton = 'Save & Authorise';
    if (subtype === 'facebook') {  
      saveButton = (
        <>
          <FacebookForm onFinish={onFinish} saveAndReauthLoading={saveAndReauthLoading} title={titleSaveButton} />
        </>
      )
    }
  }

  return (
    <Form
      onFinish={onFinish}
      form={form}
      layout="vertical"
      wrapperCol={{ span: 24 }}
    >
      {!NONAME_SUBTYPE.includes(subtype)
        ?
          (<Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please enter a name for Connector' }]}
          >
            <Input placeholder='Name' />
          </Form.Item>)
        : ''
      }
      <Row style={{ justifyContent: 'flex-end' }}>
        <Space>
          {connector ? 
            <div>
              <Button type="primary" danger onClick={() => onDeleteConnector()}>
                Delete
              </Button>
            </div> : ''
          }
          {saveButton}
        </Space>
      </Row>
      {contextHolder}
    </Form>
  )
}