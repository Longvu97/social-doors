'use client';

import { Button } from 'antd';

type FacebookFormProps = {
  onFinish: ({ reauth }: { reauth: boolean }) => void;
  saveAndReauthLoading: boolean;
  title: string;
}

export default function FacebookForm({
  onFinish,
  saveAndReauthLoading,
  title = '',
}: FacebookFormProps) {
  return (
    <>
      <Button
        type="primary"
        onClick={() => onFinish({ reauth: true })}
        loading={saveAndReauthLoading}
      >
        {title}
      </Button>
    </>
  )
}
