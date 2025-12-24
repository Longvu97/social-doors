'use client'

import { UploadOutlined } from '@ant-design/icons';
import { Button, Upload, UploadFile, UploadProps } from 'antd';
import { useCallback, memo } from 'react';

type UploadThumbnailType = {
  setThumbnail: (file: UploadFile) => void
};

function UploadThumbnail({ setThumbnail }: UploadThumbnailType) {
  const handleChange = useCallback(async ({ file }: { file: UploadFile }) => {
    console.log({ file });
    
    setThumbnail(file);
  }, [setThumbnail]);

  const props: UploadProps = {
    name: 'file',
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: () => false,
  };

  return (
    <Upload {...props} onChange={handleChange}>
      <Button icon={<UploadOutlined />}>Upload</Button>
    </Upload>
  )
}

const UploadThumbnailMemo = memo(UploadThumbnail);

export default UploadThumbnailMemo;
