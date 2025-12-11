'use client';

import { Button, Form, Input, Row, Space, message as messageComponent, Modal } from 'antd';
import { useState, useEffect } from 'react';
import { ExclamationCircleOutlined } from '@ant-design/icons';

import { fbLogin, initFacebookSDK } from '@/app/services/facebook';
// import { threadsLogin } from '@/app/services/threads';
import { mutateConnector, removeConnector } from '@/actions/connectors';
import { ConnectorType, CredentialType, SubtypeType } from '@/const/types/connector.type';
import { FACEBOOK_API_VERSION, SUPPORT_SUBTYPES, SUPPORT_TYPES } from '@/const/settings';

import FacebookForm from './FacebookForm';

type ConnectorFormProps = {
  subtype: SubtypeType;
  connector?: ConnectorType;
  settings: Record<string, string>;
  existPlatformIds?: Array<string>;
};

const NONAME_SUBTYPE = ['facebook'];

export default function ConnectorForm({
  subtype,
  connector,
  settings,
  existPlatformIds = [], 
}: ConnectorFormProps) {
  let saveButton: React.ReactNode | undefined;
  const [message, contextHolderMessage] = messageComponent.useMessage();
  const [modal, contextHolderModal] = Modal.useModal();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saveAndReauthLoading, setSaveAndReauthLoading] = useState(false);
  const [isSDKReady, setIsSDKReady] = useState(false);

  const facebookAppId = settings.facebookAppId;
  const facebookAppSecret = settings?.facebookAppSecret;

  useEffect(() => {
    if (subtype === 'facebook') {
      initFacebookSDK(facebookAppId, FACEBOOK_API_VERSION)
        .then(() => {
          setIsSDKReady(true);
          console.log('Facebook SDK initialized');
        })
        .catch((error: Error) => {
          console.error('Failed to initialize Facebook SDK:', error);
        });
    }
  }, [facebookAppId, subtype]);

  useEffect(() => {
    form.setFieldsValue(connector);
  }, [connector, form]);

  async function authFB() {
    if (!isSDKReady) {
      await initFacebookSDK(facebookAppId, FACEBOOK_API_VERSION);
      setIsSDKReady(true);
    }
  
    setSaveAndReauthLoading(true);
    try {      
      const response = await fbLogin(facebookAppId, facebookAppSecret);
      
      if (response?.pages?.length) {
        return response.pages || [];
      }

      return [];
    } catch (error) {
      console.error('Facebook login error:', error);
      throw error;
    } finally {
      setSaveAndReauthLoading(false);
    }
  }

  function finishMutate() {
    message.success('Connector created successfully!');
    form.resetFields();
    
    window.dispatchEvent(new CustomEvent('connector-saved'));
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
      const payload = {
        ...connector,
        ...values,
        subtype,
        type: SUPPORT_TYPES.CONNECTOR,
        userId: 'longvu123',
      };

      let newCredentials: CredentialType[] = [];
      if (subtype === SUPPORT_SUBTYPES.FACEBOOK && (!connector?.id || reauth)) {
        let fbCreds: CredentialType[] = await authFB();
        fbCreds = fbCreds.filter(({ id }) => !existPlatformIds.includes(id));        
        if (!fbCreds?.length) {
          console.log('No Facebook credentials obtained.');

          finishMutate();
        
          return;
        }

        newCredentials = fbCreds;
      }

      await mutateConnector(payload, newCredentials, reauth);

      finishMutate();
    } catch (error) {
      console.log('mutate connector', 'error', error);
      message.error('Failed to create connector. Please try again.');
    } finally {
      setSaveAndReauthLoading(false);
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

      message.success('Connector deleted successfully');
    } catch (error) {
      console.log('deleteConnector', 'error', error);
      
      message.error('Connection failed to delete');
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
            connectorId={connector.id}
            onFinish={onFinish}
            loading={saveAndReauthLoading}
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
          <FacebookForm
            onFinish={onFinish}
            loading={loading}
            title={titleSaveButton}
          />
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
      {contextHolderMessage}
      {contextHolderModal}
    </Form>
  )
}