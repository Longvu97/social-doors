'use client'

import { useState } from 'react';
import type { FormProps } from 'antd';
import { Button, Checkbox, Form, Input, message as messageComponent } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn, useSession } from "next-auth/react";
import Image from 'next/image';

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
      redirect: false,
      email,
      password,
      remember,
    });

    if (!response || response.error) {
      let errorMsg = response?.error || 'Sign in failed';
      if (response?.error) {
        const parsed = JSON.parse(response.error as string);
        if (parsed?.error) {
          errorMsg = parsed.error;
        }
      }

      message.error(errorMsg);

      setLoading(false);
      return;
    }

    if (response?.ok) {
      message.success('Sign in successfully!');
      await update();
      router.replace('/posts');

      router.refresh();
    }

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
