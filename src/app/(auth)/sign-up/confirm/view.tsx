'use client';

import { Button, Form, FormProps, Input, message as messageComponent } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

import LogoAuth from '@/components/LogoAuth';

export default function ConfirmView() {
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  
  const router = useRouter();

  const [message, messgeProvider] = messageComponent.useMessage();

  if (!email) {
    router.back();
  }

  const onFinish: FormProps<{ code: string }>['onFinish'] = async (values) => {
    setLoading(true);
    const response = await fetch(`/api/auth/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...values,
        email,
      })
    });

    if (!response.ok) {
      const result = await response.json();
      const errorMsg = result?.error || 'Confirm failed';
      message.error(errorMsg);
    }

    if (response.ok) {
      message.success('Code confirmed successfully!!');

      router.push(`/sign-in`);
    }

    setLoading(false);
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      marginTop: '10%',
    }}>
      <div style={{
        width: '20%',
        borderRadius: 10,
        padding: 20,
        boxShadow: 'rgba(0, 0, 0, 0.4) 0px 2px 4px, rgba(0, 0, 0, 0.3) 0px 7px 13px -3px, rgba(0, 0, 0, 0.2) 0px -3px 0px inset',
      }}>
        <LogoAuth />
        <Form
          name="basic"
          layout="vertical"
          style={{ maxWidth: 600 }}
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            name="code"            
            rules={[{ required: true, message: 'Please input your code' }]}
          >
            <Input placeholder="Enter your code"/>
          </Form.Item>

          <Form.Item label={null}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Button type="primary" htmlType="submit" loading={loading}>
              Confirm
            </Button>
          </div>
        </Form.Item>
        </Form>
      </div>
      {messgeProvider}
    </div>
  );
}
