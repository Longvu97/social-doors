'use client';

import { Button } from 'antd';

type FacebookFormProps = {
  connectorId?: string,
  onFinish: ({ reauth }: { reauth: boolean }) => void;
  loading: boolean;
  title: string;
}

export default function FacebookForm({
  connectorId,
  onFinish,
  loading,
  title = '',
}: FacebookFormProps) {
  return (
    <>
      <Button
        type="primary"
        onClick={() => onFinish({ reauth: !!connectorId })}
        loading={loading}
      >
        {title}
      </Button>
    </>
  )
}
