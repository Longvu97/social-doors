'use client'

import { Modal, Typography } from 'antd';
import React, { useEffect, useState } from 'react';

const { Text } = Typography;

type ButtonModalProps = {
  label: string | React.ReactNode;
  content: React.ReactNode,
  title?: string,
  width?: number,
  icon?: React.ReactNode,
};

export default function ButtonModal({
  label,
  content,
  title = '',
  width = 520,
  ...props
}: ButtonModalProps) {
  const [visible, setVisible] = useState(false);
  const onClose = () => setVisible(false);

  useEffect(() => {
    const handleConnectorSaved = () => {
      setVisible(false);
    };

    window.addEventListener('connector-saved', handleConnectorSaved);
    return () => {
      window.removeEventListener('connector-saved', handleConnectorSaved);
    };
  }, [setVisible]);

  return (
    <>
      <Text onClick={() => setVisible(true)} {...props}>
        {label}
      </Text>
      <Modal
        width={width}
        title={title}
        open={visible}
        onCancel={onClose}
        maskClosable
        footer={null}
      >
        {content}
      </Modal>
    </>
  )
}