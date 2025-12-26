'use client'

import type { FormProps } from 'antd';
import { Button, Form, Input, message as messageComponent } from 'antd';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

import { emailRules, passwordRules } from '../utils';
import { useState } from 'react';

type FieldType = {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
};

export default function SignupView() {
  const [loading, setLoading] = useState(false);
  const [message, messgeProvider] = messageComponent.useMessage();
  const router = useRouter();

  const onFinish: FormProps<FieldType>['onFinish'] = async (values) => {
    setLoading(true);
    const response = await fetch(`/api/auth/sign-up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });

    let result;
    try {
      result = await response.json();
    } catch (error) {
      console.log('sign up', 'error', error);
      
      message.error('Unexpected server error');
      setLoading(false);
      return;
    }

    if (!response.ok) {
      const errorMsg = result?.error || 'Sign up failed';
      message.error(errorMsg);
      setLoading(false);
      return;
    }

    message.success('Sign up successfully!!');
    router.push(`/sign-up/confirm?email=${encodeURIComponent(values.email)}`);

    setLoading(false);
  };

  return (
    <div style={{
      width: '30%',
      borderRadius: 10,
      padding: 20,
      boxShadow: 'rgba(0, 0, 0, 0.4) 0px 2px 4px, rgba(0, 0, 0, 0.3) 0px 7px 13px -3px, rgba(0, 0, 0, 0.2) 0px -3px 0px inset',
    }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
        <Image src='/logos/logo.png' alt='social-doors-logo' width={120} height={120} />
      </div>
      <Form
        name="basic"
        layout="vertical"
        style={{ maxWidth: 600 }}
        onFinish={onFinish}
        autoComplete="off"
      >
        <Form.Item<FieldType>
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Please input your email' },
            ...emailRules,
          ]}
        >
          <Input />
        </Form.Item>

        <Form.Item<FieldType>
          label="Your name"
          name="username"
          rules={[{ required: true, message: 'Please input your name'}]}
        >
          <Input />
        </Form.Item>

        <Form.Item<FieldType>
          label="Password"
          name="password"
          rules={passwordRules}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item<FieldType>
          label="Confirm Password"
          name="confirmPassword"
          rules={[
            ...passwordRules,
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('The confirm password does not match!'));
              },
            }),
          ]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item label={null}>
          <Button type="primary" htmlType="submit" loading={loading}>
            Sign up
          </Button>
        </Form.Item>
        {messgeProvider}
      </Form>

      <p>Already have an account?  <Link href='/sign-in'>Sign In</Link></p>
    </div>
  )
}
