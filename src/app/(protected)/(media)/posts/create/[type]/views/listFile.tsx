'use client'

import { ProgressMap } from "@/const/types/file.type";
import { DeleteOutlined, FileImageOutlined, PlayCircleOutlined, LoadingOutlined, CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { Button, List, Modal, UploadFile } from "antd";

type ListFilesProps = {
  fileList: UploadFile[];
  previewItem: UploadFile | null;
  previewVisible: boolean;
  uploadProgressFiles: ProgressMap;
  handlePreview: (item: UploadFile) => void;
  handleDelete: (uid: string) => void;
  setPreviewVisible: (value: boolean) => void;
}

export default function ListFiles({
  fileList,
  previewItem,
  previewVisible,
  handlePreview,
  handleDelete,
  setPreviewVisible,
  uploadProgressFiles,
}: ListFilesProps) {
  return (
    <div style={{ width: '100%' }}>
      <List
        grid={{ gutter: 8, xs: 2, sm: 3, md: 4, lg: 5, xl: 6, xxl: 7 }}
        dataSource={fileList}
        renderItem={(item) => {
          const isVideo = item.type?.startsWith('video/');
          const isImage = item.type?.startsWith('image/');
          const progress = uploadProgressFiles[item.name];
          const isUploading = progress?.status === 'uploading';
          const isCompleted = progress?.status === 'completed';
          const isError = progress?.status === 'error';

          return (
            <List.Item style={{ height: '100%' }}>
              <div
                style={{
                  border: '1px solid #d9d9d9',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  background: '#fff',
                  transition: 'all 0.3s',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  boxSizing: 'border-box',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
                  e.currentTarget.style.borderColor = '#40a9ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.borderColor = '#d9d9d9';
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    paddingTop: '100%',
                    background: '#f0f0f0',
                    overflow: 'hidden',
                    cursor: 'pointer',
                  }}
                  onClick={() => handlePreview(item)}
                >
                  {/* Upload Progress Overlay */}
                  {progress && progress.status !== 'completed' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        background: 'rgba(0, 0, 0, 0.6)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1,
                      }}
                    >
                      {isUploading && (
                        <>
                          <LoadingOutlined style={{ fontSize: '32px', color: '#fff', marginBottom: '8px' }} />
                          <div style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold' }}>
                            {progress.percentage}%
                          </div>
                          {progress.total > 0 && (
                            <div style={{ color: '#fff', fontSize: '12px', marginTop: '4px' }}>
                              {(progress.loaded / (1024 * 1024)).toFixed(1)} MB / {(progress.total / (1024 * 1024)).toFixed(1)} MB
                            </div>
                          )}
                        </>
                      )}
                      {isError && (
                        <>
                          <CloseCircleOutlined style={{ fontSize: '32px', color: '#ff4d4f', marginBottom: '8px' }} />
                          <div style={{ color: '#fff', fontSize: '14px' }}>Upload Failed</div>
                        </>
                      )}
                    </div>
                  )}

                  {isVideo && item.preview && (
                    <>
                      <video
                        src={item.preview}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          fontSize: '48px',
                          color: 'rgba(255, 255, 255, 0.9)',
                          textShadow: '0 2px 8px rgba(0,0,0,0.3)',
                        }}
                      >
                        <PlayCircleOutlined />
                      </div>
                    </>
                  )}
                  {isImage && item.preview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.preview}
                      alt={item.name}
                      width={100}
                      height={100}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  )}
                </div>
                <div
                  style={{
                    padding: '8px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    borderTop: '1px solid #f0f0f0',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    {isUploading && <LoadingOutlined style={{ fontSize: '16px', color: '#1890ff' }} />}
                    {isCompleted && <CheckCircleOutlined style={{ fontSize: '16px', color: '#52c41a' }} />}
                    {isError && <CloseCircleOutlined style={{ fontSize: '16px', color: '#ff4d4f' }} />}
                    {!progress && (
                      <>
                        {isVideo ? (
                          <PlayCircleOutlined style={{ fontSize: '16px', color: '#1890ff' }} />
                        ) : (
                          <FileImageOutlined style={{ fontSize: '16px', color: '#52c41a' }} />
                        )}
                      </>
                    )}
                    <span
                      style={{
                        fontSize: '13px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={item.name}
                    >
                      {item.name}
                    </span>
                  </div>
                  <Button
                    type="text"
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(item.uid)}
                    style={{ flexShrink: 0 }}
                  />
                </div>
              </div>
            </List.Item>
          );
        }}
      />

      <Modal
        open={previewVisible}
        footer={null}
        onCancel={() => setPreviewVisible(false)}
        width={800}
        centered
        destroyOnHidden
      >
        {previewItem && (
          <div>
            <h3 style={{ marginBottom: '16px' }}>{previewItem.name}</h3>
            {previewItem.type?.startsWith('video/') ? (
              <video
                controls
                autoPlay
                style={{ width: '100%', maxHeight: '70vh' }}
                src={previewItem.preview || previewItem.url}
                key={previewItem.uid}
              >
                Your browser does not support the video tag.
              </video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewItem.preview || previewItem.url || ''}
                alt={previewItem.name}
                style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain' }}
                key={previewItem.uid}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}