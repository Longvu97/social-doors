'use client'

import { useState } from 'react';
import type { FormProps } from 'antd';
import { Button, Checkbox, Form, Input, message as messageComponent } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from "next-auth/react";

import { emailRules } from '../utils';

type FieldType = {
  email: string;
  password: string;
  remember: string;
};

export default function SigninForm() {
  const { update } = useSession();
  const [message, messgeProvider] = messageComponent.useMessage();
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const onFinish: FormProps<FieldType>['onFinish'] = async (values) => {
    setLoading(true);
    const { email, password, remember } = values;
    
    const response = await signIn("credentials", {
      redirect: true,
      email,
      password,
      remember,
    });

    if (!response || response.error) {
      message.error(response?.error || 'Sign in failed');

      setLoading(false);
      return;
    }

    if (response?.ok) {
      message.success('Sign in successfully!');
      await update();
      router.push('/posts');
    }

    setLoading(false);
  };

  return (
    <div style={{ width: '20%' }}>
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
            ...emailRules
          ]}
        >
          <Input />
        </Form.Item>

        <Form.Item<FieldType>
          label="Password"
          name="password"
          rules={[{ required: true, message: 'Please input your password!' }]}
        >
          <Input.Password />
        </Form.Item>

        <Form.Item<FieldType> name="remember" valuePropName="checked">
          <Checkbox>Remember me</Checkbox>
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            Sign in
          </Button>
        </Form.Item>
        {messgeProvider}
      </Form>
      
      <p>Don&apos;t have an account?  <Link href='/sign-up'>Sign up here</Link></p>
      <br />
      <Link href='/forgot-password'>Forget password</Link>
    </div>
  )
}
