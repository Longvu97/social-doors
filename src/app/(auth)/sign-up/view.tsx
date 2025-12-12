'use client'

import type { FormProps } from 'antd';
import { Button, Form, Input, message as messageComponent } from 'antd';
import { useRouter } from 'next/navigation';
import { emailRules, passwordRules } from '../utils';

type FieldType = {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
};

export default function SignupView() {
  const [message, messgeProvider] = messageComponent.useMessage();
  const router = useRouter();

  const onFinish: FormProps<FieldType>['onFinish'] = async (values) => {
    const response = await fetch(`/api/auth/sign-up`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });

    if (response.ok) {
      message.success('Sign up successfully!!');

      router.push('/sign-in');
    }
  };

  return (
    <Form
      name="basic"
      labelCol={{ span: 8 }}
      wrapperCol={{ span: 16 }}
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
        <Button type="primary" htmlType="submit">
          Sign up
        </Button>
      </Form.Item>
      {messgeProvider}
    </Form>
  )
}
