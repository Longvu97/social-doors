'use client'

import { CopyOutlined, InboxOutlined, MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";
import type { UploadProps, UploadFile } from 'antd';
import { Col, Input, Row, Typography, Upload, Button, message as messageComponent, Space, DatePicker, ConfigProvider, Skeleton } from "antd";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { v4 as uuidv4 } from 'uuid';
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import Link from 'next/link';
import { useSession } from "next-auth/react";
import { useRouter } from 'next/navigation';
import { Upload as UploadStorage } from "@aws-sdk/lib-storage";

import { BUCKET_NAME, COMMENT_LIMIT, CONNECTOR_POST_STATUS, MAX_FILES_BY_POST_SUBTYPE, ONE_HOUR, POST_SUBTYPES, SUPPORT_TYPES } from "@/const/settings";
import AvatarConnector from "@/components/AvatarConnector";
import { mutatePost } from "@/actions/post";
import { s3Client } from "@/lib/aws/s3Client";
import { ConnectorType } from "@/const/types/connector.type";
import { CONNECTORS } from "@/app/(protected)/(connectors)/connectors/const";

import ListFiles from "./listFile";
import {
  PostFileType,
  PostConnectorMapType,
  SubtypePostTypes,
  ConnectorPostDetailType,
} from "@/const/types/post.type";
import { mapMimeToSupported } from "@/const/utils";
import dayjsClient from "@/lib/dayjs";
import { ProgressMap } from "@/const/types/file.type";
import PickThumbnailMemo from "@/components/Post/PickThumbnail";

const { TextArea } = Input;
const { Dragger } = Upload;
const { Title } = Typography;

const DraggerFiles = ({ uploadProps }: { uploadProps: UploadProps }): React.ReactNode => {
  return (
    <Dragger
      {...uploadProps}
      listType="picture-card"
    >
      <p className="ant-upload-drag-icon">
        <InboxOutlined />
      </p>
      <p className="ant-upload-text">Click or drag file to this area to upload</p>
      <p className="ant-upload-hint">Images or Videos</p>
    </Dragger>
  )
};

const ListConnector = React.memo(({
  connectors,
  onSelectedConnector,
  selectedConnectors
}: {
  connectors: ConnectorType[] | ConnectorPostDetailType[];
  onSelectedConnector: (connector: ConnectorType | ConnectorPostDetailType) => void;
  selectedConnectors: (ConnectorType | ConnectorPostDetailType)[];
}) => {
  const result = [];

  for (const conn of connectors) {
    const { id, subtype } = conn;
    const icon = CONNECTORS[subtype].icon || CONNECTORS[subtype].iconImage;
    const isSelected = selectedConnectors.some(({ id: selectedId }) => selectedId === id);

    result.push(
      <div
        key={id}
        style={{
          padding: 10,
          display: 'inline-flex',
        }}
      >
        <AvatarConnector
          icon={icon}
          isSelected={isSelected}
          onSelectedConnector={onSelectedConnector}
          connector={conn}
        />
      </div>
    )
  }

  return result;
});

ListConnector.displayName = 'ListConnector';

const VALIDATE_ENABLED_POST = {
  post: (files: UploadFile[], description?: string): boolean => {
    return !!(description?.trim() || files.length);
  },
  video: (files: UploadFile[]): boolean => {
    return files.length > 0;
  },
};

function dataURItoBlob(uri: string) {
  const parts = uri.split(',');
  const mimeString = parts[0].split(':')[1].split(';')[0];
  const binary = atob(parts[1]);
  const array = [];
  for (let i = 0; i < binary.length; i++) {
      array.push(binary.charCodeAt(i));
  }

  return new Blob([new Uint8Array(array)], { type: mimeString });
}

export default function CreatePostView({ type: subtypePost }: { type: SubtypePostTypes }) {
  const { data: session } = useSession();
  const currentDate: Dayjs = dayjsClient();
  const s3Ref = useRef<S3Client | null>(null);
  const router = useRouter();
  const uploadId = useRef(uuidv4());

  const [visibleThumbnail, setVisibleThumbnail] = useState<boolean>(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  // const [thumbnailFile, setThumbnailFile] = useState<UploadFile | null>(null);

  const [uploadProgress, setUploadProgress] = useState<ProgressMap>({});
  
  const [message, contextHolderMessage] = messageComponent.useMessage();

  const [loading, setLoading] = useState(false);

  const [loadingConnector, setLoadingConnector] = useState(false);
  const [connectors, setConnectors] = useState<ConnectorType[]>([]);

  const [selectedConnectors, setSelectedConnectors] = useState<(ConnectorType | ConnectorPostDetailType)[]>([]);
  const [dateTimeSchedule, setDateTimeSchedule] = useState<Dayjs>(currentDate.add(1, 'minute'));
  const [isInvalidDate, setIsInvalidDate] = useState<boolean>(false);

  // states about files
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewItem, setPreviewItem] = useState<UploadFile | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);

  const [comments, setComments] = useState<{ content: string }[]>([{ content: '' }]);

  const addComment = () => {
    setComments([...comments, { content: '' }]);
  };

  const removeComment = (index: number) => {
    setComments(comments.filter((_, i) => i !== index));
  };

  const onChangeConmment = (value: string, index: number) => {
    const newComments = [...comments];
    newComments[index] = { ...newComments[index], content: value };

    setComments(newComments);
  };
  
  // states about description
  const [description, setDescription] = useState<string>('');
  // const [descriptionByFollow, setDescriptionByFollow] = useState<CustomDescriptionType>();
  // const [descriptionFollow, setDescriptionFollow] = useState<string>('none');
  // const [selectedFollowDes, setSelectedFollowDes] = useState<{ type: string; values: string[] }>({ type: '', values: [] });
  // const [cusDescription, setCusDescription] = useState<string>('');

  const isDisabledPost = useMemo(() => {
    return (
      selectedConnectors.length === 0 ||
      !VALIDATE_ENABLED_POST[subtypePost](fileList, description) ||
      !Object.values(uploadProgress).every(({ status }) => status === 'completed') ||
      isInvalidDate
    );
  }, [selectedConnectors.length, subtypePost, fileList, description, uploadProgress, isInvalidDate]);

  const fetchConnectors = async () => {
    try {
      setLoadingConnector(true);
      const response = await fetch('/api/connectors');
      if (response.ok) {
        const connectors: ConnectorType[] = await response.json();
        setConnectors(connectors);
      }
    } catch (error) {
      console.error('Failed to fetch connectors:', error);
    } finally {
      setLoadingConnector(false);
    }
  };

  const fetchTempToken = useCallback(async () => {
    const userId = session?.user.id;
    const response = await fetch(`/api/s3-credentials?userId=${userId}`, { next: { revalidate: ONE_HOUR }});
    const creds = await response.json();
    const s3 = s3Client(creds);

    s3Ref.current = s3 as unknown as typeof s3Ref.current;
  }, [session?.user.id])

  useEffect(() => {
    fetchConnectors();
    fetchTempToken();
  }, [fetchTempToken]);

  // const descriptionFollowOptions = [{
  //   value: 'none',
  //   label: 'None',
  // }, {
  //   value: 'type',
  //   label: 'Type',
  // }, {
  //   value: 'connector',
  //   label: 'Connector',
  // }];

  // const isDisabledDesciption = !description || !selectedConnectors.length;
  
  // const descConnectorTypes: SelectDescriptionBySubtypeType[] = Array.from(
  //   new Set(selectedConnectors.map(({ subtype }) => subtype))
  // ).map((subtype) => {
  //   const icon = CONNECTORS[subtype].icon;
  //   return {
  //     value: subtype,
  //     label: (
  //       <>
  //         {icon}
  //         {' '}
  //         {upperfirst(subtype)}
  //       </>
  //     ),
  //   };
  // });

  // const descConnectors = useMemo<SelectDescriptionByConnectorType[]>(() => {
  //   if (selectedConnectors.length) {
  //     return selectedConnectors.map(({ id, subtype, name }) => {
  //       const icon = CONNECTORS[subtype].icon;
  //       return { 
  //         value: `${id}#${name}`, 
  //         label: (
  //           <>
  //             {icon}
  //             {' '}
  //             {name}
  //           </>
  //         )
  //       };
  //     });
  //   }

  //   return [{ value: 'all', label: 'All' }]
  // }, [selectedConnectors]);

  // const onChangeSelectedDesFollow = (type: string, values: Array<string>) => {
  //   const newValues = values.map((val) => {
  //     if (val.indexOf('#') > -1) {
  //       const [id] = val.split('#');

  //       return id;
  //     }

  //     return val;
  //   });

  //   setSelectedFollowDes({
  //     values: newValues,
  //     type,
  //   })
  // };

    // const onUpdateCustomDescription = () => {
  //   const keys = selectedFollowDes.values;
  //   const descriptionMaps = { ...descriptionByFollow };
  //   keys.forEach((key) => {
  //     (descriptionMaps as Record<string, string>)[key] = cusDescription;
  //   });

  //   setDescriptionByFollow(descriptionMaps);
  // }  

  const generateThumbnail = useCallback((videoFile: UploadFile): Promise<string> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = 'anonymous';
      video.preload = 'metadata';
  
      video.style.position = 'fixed';
      video.style.left = '-9999px';
      video.style.opacity = '0';
      video.style.pointerEvents = 'none';
  
      // Add video to DOM before loading
      document.body.appendChild(video);
  
      video.onloadedmetadata = () => {
        // Ensure video duration is valid before seeking
        if (video.duration > 0) {
          video.currentTime = Math.min(1, video.duration * 0.1);
        } else {
          video.remove();
          reject(new Error('Invalid video duration'));
        }
      };
  
      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          video.remove();
          reject(new Error('Failed to get canvas context'));
          return;
        }
  
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        
        video.remove();
        resolve(dataUrl);
      };
  
      video.onerror = (e) => {
        console.error('Video loading error:', e);
        video.remove();
        reject(new Error('Failed to load video'));
      };
  
      if (videoFile.url) {
        video.src = videoFile.url;
        video.load();
      } else if (videoFile.originFileObj) {
        const objectUrl = URL.createObjectURL(videoFile.originFileObj);
        video.src = objectUrl;
        video.load();
        
        video.onloadeddata = () => {
          URL.revokeObjectURL(objectUrl);
        };
      } else {
        video.remove();
        reject(new Error('No video source available'));
      }
    });
  }, []);

  const handleUpload = useCallback(
    async ({ fileList: newFileList }: { fileList: UploadFile[] }) => {
      const userId = session?.user.id;
      const updatedList = newFileList.map((item) => {
        if (!item.url && item.originFileObj) {
          const blob = item.originFileObj;
          item.preview = URL.createObjectURL(blob);
          item.type = item.type;
        }

        return item;
      });

      const initialProgress: ProgressMap = {};
      newFileList.forEach(({ name }) => {
        initialProgress[name] = {
          fileName: name,
          loaded: 0,
          total: 0,
          percentage: 0,
          status: 'pending',
        };
      });
      setUploadProgress(initialProgress);

      setFileList(updatedList);

      await Promise.all(newFileList.map(async ({ name, originFileObj }) => {
        const path = `${userId}/${uploadId.current}/${name}`;

        const arrayBuffer = originFileObj ? await originFileObj.arrayBuffer() : undefined;

        if (!arrayBuffer) return;

        const body = new Uint8Array(arrayBuffer);

        const params = {
          Bucket: BUCKET_NAME,
          Key: path,
          Body: body,
        };

        try {
          if (!s3Ref.current) {
            throw new Error('S3 client is not initialized');
          }

          // Update status to uploading
          setUploadProgress((prev) => ({
            ...prev,
            [name]: { ...prev[name], status: 'uploading' },
          }));

          const parallelUploads3 = new UploadStorage({
            client: s3Ref.current as S3Client,
            params,
            queueSize: 4,
            partSize: 1024 * 1024 * 5,
          });

          parallelUploads3.on('httpUploadProgress', (progress) => {
            const loaded = progress.loaded || 0;
            const total = progress.total || 0;
            const percentage = total > 0 ? Math.round((loaded / total) * 100) : 0;

            setUploadProgress((prev) => ({
              ...prev,
              [name]: {
                ...prev[name],
                loaded,
                total,
                percentage,
                status: 'uploading',
              },
            }));
          });

          await parallelUploads3.done();

          setUploadProgress((prev) => ({
            ...prev,
            [name]: { ...prev[name], percentage: 100, status: 'completed' },
          }));
        } catch (err: unknown) {
          if (err instanceof Error && err.name === 'ExpiredToken') {
            console.log('Your upload session has expired. Please refresh and try again.');
          } else if (err instanceof Error) {
            console.log('Upload failed: ' + (err.message || 'Unknown error'));
          } else {
            console.log('Upload failed due to an unknown error');
          }
          throw err;
        }
      }));

      return false;
    },
    [session?.user.id, setUploadProgress, setFileList, uploadId, s3Ref],
  );

  const handlePreview = useCallback((item: UploadFile) => {
    setPreviewItem(item);
    setPreviewVisible(true);
  }, [setPreviewItem]);

  const handleDelete = (uid: string) => {
    const newList = fileList.filter(item => item.uid !== uid);
    setFileList(newList);

    message.success('File removed');
  };

  const onSelectedConnector = useCallback((conn: ConnectorType | ConnectorPostDetailType) => {
    setSelectedConnectors((prev) => {
      if (prev.find(({ id }) => id === conn.id)) {
        return prev.filter(({ id }) => id !== conn.id);
      }

      return [...prev, conn];
    });
  }, []);

  const disabledTime = (current: Dayjs) => {
    if (!current) {
      return {}
    }

    const now = dayjsClient();
    const isToday = current.isSame(now, 'day');

    return {
      disabledHours: () =>
        isToday
          ? Array.from({ length: now.hour() }, (_, i) => i)
          : [],
      disabledMinutes: () =>
        isToday && current.hour() === now.hour()
          ? Array.from({ length: now.minute() + 1 }, (_, i) => i)
          : [],
    };
  }

  const onChangeDescription = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { value } = e.target;
    setDescription(value);
  }

  const onFinish = async ({ isSchedule }: { isSchedule: boolean }) => {
    setLoading(true);
    try {
      const userId = session?.user.id;
      if (!userId) {
        message.error('User not found');

        return;
      }

      if (isSchedule) {
        const invalidDate = dayjs(dateTimeSchedule).isBefore(dayjs().add(1, 'minute'), 'minute');
        setIsInvalidDate(invalidDate);

        if (invalidDate) {
          message.error('Schedule time is invalid');

          return;
        }
      }

      let fileUploads: PostFileType[] = [];
      let previewFile;
      if (fileList.length) {
        fileUploads = fileList.map(({ name, type, size }) => ({
          name,
          type: mapMimeToSupported(type),
          size: typeof size === 'number' ? size : undefined,
        }));

        if (subtypePost === POST_SUBTYPES.VIDEO) {
          let thumbnail = thumbnailUrl;
          if (!thumbnailUrl) {
            thumbnail = await generateThumbnail(fileList[0]);
          }
  
          if (thumbnail) {
            previewFile = `thumbnail-${fileList[0].name}`;        
            const thumbnailblob = dataURItoBlob(thumbnail);
            const command = new PutObjectCommand({
              Bucket: BUCKET_NAME,
              Key: `${userId}/${uploadId.current}/${previewFile}`,
              Body: thumbnailblob,
              ContentType: thumbnailblob.type,
            });
  
            await s3Ref.current?.send(command);
          }
        } else {
          previewFile = fileList[0].name;
        }
      }

      const connectorMatching: PostConnectorMapType = {};
      for (const { id, platformId, subtype } of selectedConnectors) {
        connectorMatching[id] = {
          status: CONNECTOR_POST_STATUS.PROCCESSING,
          platformId,
          subtype,
        };
      }
      
      const payload = {
        type: SUPPORT_TYPES.POST,
        connectors: connectorMatching,
        description,
        scheduleTime: isSchedule && dateTimeSchedule ? dayjsClient(dateTimeSchedule).utc().unix() : undefined,
        files: fileUploads,
        isSchedule,
        uploadId: fileUploads.length ? uploadId.current : undefined,
        userId,
        subtype: subtypePost,
        previewFile,
        comments,
      };

      await mutatePost(payload);

      await message.success('Post created successfully!');
      
      router.push('/posts');
    } catch (error) {
      console.log('mutate post', 'error', error);
      message.error('Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Row>
      <Col span={16}>
        <ConfigProvider
          theme={{
            components: {
              Button: {
                defaultHoverColor: 'black',
                defaultHoverBorderColor: 'black'
              },
            }
          }}
        >
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Row gutter={16}>
              <Col><Title level={4}>Connectors</Title></Col>
              <Col>
                {connectors.length && selectedConnectors.length === connectors.length
                  ? <Button onClick={() => setSelectedConnectors([])}>Discard All</Button> 
                  : <Button
                      onClick={() => setSelectedConnectors(connectors)}
                      disabled={!connectors.length}
                    >Select all</Button>
                }
              </Col>
            </Row>
            <Space size={28} direction="horizontal">
            {loadingConnector
              ? <Skeleton loading={loadingConnector} active avatar />
              : connectors.length
                ? <ListConnector
                    connectors={connectors}
                    onSelectedConnector={onSelectedConnector}
                    selectedConnectors={selectedConnectors}
                  />
                : (
                  <Link href="/connectors">
                    <Button type="primary">Create Connectors</Button>
                  </Link>
                )
            }
            </Space>
            <Row>
              <Col span={8}><Title level={4}>Description</Title></Col>
              <Col span={8} offset={8} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button onClick={async () => {
                  await navigator.clipboard.writeText(description);
                  message.success('Description copied successfully!')
                }}>
                  <CopyOutlined />
                </Button>
              </Col>
            </Row>
            <TextArea
              placeholder="Enter description"
              maxLength={3000}
              showCount
              autoSize={{ minRows: 5 }}
              size="middle"
              onChange={(e) => onChangeDescription(e)}
            />
            {/* <Row gutter={16}>
              <Col>
                <Title level={5}>Customize follow:</Title>
              </Col>
              <Col>
                <Select
                  disabled={isDisabledDesciption}
                  placeholder="Select follow"
                  showSearch
                  style={{ width: 130 }}
                  onChange={(value) => setDescriptionFollow(value)}
                  options={descriptionFollowOptions}
                />
              </Col>
              <Col>
                <Select
                  mode="multiple"
                  disabled={isDisabledDesciption || descriptionFollow !== 'type'}
                  placeholder="By Type"
                  showSearch
                  style={{ width: 130 }}
                  onChange={(value) => onChangeSelectedDesFollow('byType', value)}
                  options={descConnectorTypes}
                />
              </Col>
              <Col>
                <Select
                  mode="multiple"
                  maxTagCount={1}
                  popupMatchSelectWidth={false}
                  disabled={isDisabledDesciption || descriptionFollow !== 'connector'}
                  placeholder="By Connector"
                  showSearch
                  filterOption={(input: string, option?: { value?: string }) =>
                    (option?.value ? option.value.toLowerCase() : '').includes(input.toLowerCase())
                  }
                  style={{ width: 200 }}
                  onChange={(value) => onChangeSelectedDesFollow('byConnector', value)}
                  options={descConnectors}
                />
              </Col>
              <Col>
                <Button
                  disabled={isDisabledDesciption || descriptionFollow === 'none' || selectedFollowDes.type === ''}
                  onClick={onUpdateCustomDescription}
                >
                  Save
                </Button>
              </Col>
            </Row>
            {
              !isDisabledDesciption && descriptionFollow !== 'none' && selectedFollowDes.type !== ''
              ? <TextArea
                  placeholder="Enter customize description"
                  maxLength={3000}
                  showCount
                  autoSize={{ minRows: 5 }}
                  size="middle"
                  onChange={(e) => setCusDescription(e.target.value)}
                /> : '' 
            } */}
            <Title level={4}>Files</Title>
            <DraggerFiles uploadProps={{
              multiple: subtypePost !== 'video',
              accept: MAX_FILES_BY_POST_SUBTYPE[subtypePost].accept,
              beforeUpload: () => false,
              fileList: fileList,
              onChange: handleUpload,
              showUploadList: false,
              maxCount: MAX_FILES_BY_POST_SUBTYPE[subtypePost].maxFiles,
            }} />
            {fileList.length ? (
              <ListFiles
                fileList={fileList}
                previewItem={previewItem}
                previewVisible={previewVisible}
                handlePreview={handlePreview}
                handleDelete={handleDelete}
                setPreviewVisible={setPreviewVisible}
                uploadProgressFiles={uploadProgress}
              /> 
            ): ''}
          </Space>
          {subtypePost === POST_SUBTYPES.VIDEO && fileList.length
            ?
              <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <span>Thumbnail:</span>
                {/* <UploadThumbnailMemo setThumbnail={setThumbnailFile} /> */}
                <PickThumbnailMemo
                  video={fileList[0]}
                  setThumbnail={setThumbnailUrl}
                  visible={visibleThumbnail}
                  setVisible={setVisibleThumbnail}
                />
              </div>
            : ''
          }
          <br />
          {subtypePost === POST_SUBTYPES.VIDEO && thumbnailUrl
            ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbnailUrl}
                  alt="thumbnail"
                  style={{ borderRadius: 20 }}
                />
              )
            : null
          }
        </ConfigProvider>
      </Col>
      <Col span={8}>
        <Row style={{ justifyContent: 'space-around' }}>
          <Space>
            <Button
              disabled={!!isDisabledPost}
              style={{ backgroundColor: '#f2e8df', color: '#fb8159'}}
              onClick={() => onFinish({ isSchedule: false })}
              loading={loading}
            >
              Post Now
            </Button>
            <Button
              disabled={!!isDisabledPost || !dateTimeSchedule}
              style={{
                backgroundColor: '#fb8159',
                color: '#f2e8df',
              }}
              onClick={() => onFinish({ isSchedule: true })}
              className="no-hover-color"
              loading={loading}
            >
              Schedule
            </Button>
            <DatePicker
              needConfirm={false}
              value={dateTimeSchedule}
              showTime={{ format: 'HH:mm' }}
              format="YYYY-MM-DD HH:mm"
              status={isInvalidDate ? 'error' : undefined}
              onChange={async (value) => {
                setDateTimeSchedule(value);

                const invalidDate = dayjs(value).isBefore(dayjs().add(1, 'minute'), 'minute');        
                setIsInvalidDate(invalidDate);
                if (invalidDate) {
                  await message.error('Schedule time is invalid');
                }
              }}
              disabledDate={(current) => current && current < dayjsClient().startOf('day')}
              disabledTime={disabledTime}
              onOpenChange={() => {
                if (!dateTimeSchedule) {
                  setDateTimeSchedule(dayjsClient().add(1, 'minute'));
                }
              }}
            />
          </Space>
        </Row>
        <br />
        <div style={{ paddingLeft: 20, paddingTop: 20, width: '100%' }}>
          <h2>Comments</h2>
          <br />
          <Space direction="vertical" style={{ width: '100%' }}>
            {comments.map((comment, index) => (
              <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', width: '100%' }}>
                <TextArea
                  value={comment.content}
                  onChange={(e) => onChangeConmment(e.target.value, index)}
                  maxLength={1000}
                  autoSize={{ minRows: 2, maxRows: 6 }}
                  style={{ marginBottom: 10 }}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  {index === comments.length - 1 && (
                    <Button
                      type="dashed"
                      onClick={addComment}
                      icon={<PlusOutlined />}
                      style={{ alignSelf: 'center' }}
                      disabled={comments.length >= COMMENT_LIMIT}
                    />
                  )}
                  <Button
                    color="danger"
                    variant="solid"
                    onClick={() => removeComment(index)}
                    icon={<MinusCircleOutlined />}
                    disabled={comments.length === 1}
                    style={{ alignSelf: 'center' }}
                  />
                </div>
              </div>
            ))}
          </Space>
        </div>
      </Col>
      {contextHolderMessage}
    </Row>
  )
}
