'use client'

import { SelectOutlined } from '@ant-design/icons';
import { Button, Image, Modal, UploadFile } from 'antd';
import { useCallback, memo, useRef } from 'react';

type PickThumbnailType = {
  video: UploadFile;
  setThumbnail: (url: string) => void;
  visible: boolean;
  setVisible: (visible: boolean) => void;
};

function PickThumbnail({ video, setThumbnail, visible, setVisible }: PickThumbnailType) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const generateThumbnail = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setThumbnail(dataUrl);
  }, [setThumbnail]);

  const handleOk = () => {
    setVisible(false);
  };

  const handleCancel = () => {
    setVisible(false);
  };

  return (
    <>
      <Button icon={<SelectOutlined />} onClick={() => setVisible(true)}>
        Pick
      </Button>
      <Modal
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <video
          ref={videoRef}
          controls
          style={{ width: '100%', maxHeight: '70vh' }}
          src={video.preview || video.url}
          key={video.uid}
          onSeeked={generateThumbnail}
        >
          Your browser does not support the video tag.
        </video>
        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </Modal>
    </>
  )
}

const PickThumbnailMemo = memo(PickThumbnail);

export default PickThumbnailMemo;
