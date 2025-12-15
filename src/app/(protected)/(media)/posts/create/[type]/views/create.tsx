'use client'

import { CopyOutlined, InboxOutlined } from "@ant-design/icons";
import type { UploadProps, UploadFile } from 'antd';
import { Col, Input, Row, Typography, Upload, Button, message as messageComponent, Space, DatePicker, Select, ConfigProvider } from "antd";
import React, { useCallback, useMemo, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import upperfirst from 'lodash.upperfirst';
import { v4 as uuidv4 } from 'uuid';
import { PutObjectCommand } from "@aws-sdk/client-s3";
import Link from 'next/link';
import { useSession } from "next-auth/react";

import { CONNECTOR_POST_STATUS, ENV, MAX_FILES_BY_POST_SUBTYPE } from "@/const/settings";
import AvatarConnector from "@/components/AvatarConnector";
import { mutatePost } from "@/actions/post";
import { s3Client } from "@/app/lib/s3Client";
import { ConnectorType } from "@/const/types/connector.type";
import { CONNECTORS } from "@/app/(protected)/(connectors)/connectors/const";

import ListFiles from "./listFile";
import {
  CustomDescriptionType,
  SelectDescriptionBySubtypeType,
  SelectDescriptionByConnectorType,
  PostFileType,
  PostConnectorMapType,
  SubtypePostTypes,
} from "@/const/types/post.type";
import { mapMimeToSupported } from "@/const/utils";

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
  connectors: ConnectorType[];
  onSelectedConnector: (connector: ConnectorType) => void;
  selectedConnectors: ConnectorType[];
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

export default function CreatePostView({ connectors, type: subtypePost }: { connectors: ConnectorType[], type: SubtypePostTypes }) {
  const { data: session } = useSession();
  const currentDate: Dayjs = dayjs();
  const [message, contextHolderMessage] = messageComponent.useMessage();

  const [selectedConnectors, setSelectedConnectors] = useState<ConnectorType[]>([]);
  const [dateTimeSchedule, setDateTimeSchedule] = useState<Dayjs>(currentDate);

  // states about files
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewItem, setPreviewItem] = useState<UploadFile | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  
  // states about description
  const [description, setDescription] = useState<string>('');
  const [descriptionByFollow, setDescriptionByFollow] = useState<CustomDescriptionType>();
  const [descriptionFollow, setDescriptionFollow] = useState<string>('none');
  const [selectedFollowDes, setSelectedFollowDes] = useState<{ type: string; values: string[] }>({ type: '', values: [] });
  const [cusDescription, setCusDescription] = useState<string>('');

  const isDisabledPost = selectedConnectors.length === 0 || (ListFiles.length === 0 && !description);

  const descriptionFollowOptions = [{
    value: 'none',
    label: 'None',
  }, {
    value: 'type',
    label: 'Type',
  }, {
    value: 'connector',
    label: 'Connector',
  }];

  const isDisabledDesciption = !description || !selectedConnectors.length;
  
  const descConnectorTypes: SelectDescriptionBySubtypeType[] = Array.from(
    new Set(selectedConnectors.map(({ subtype }) => subtype))
  ).map((subtype) => {
    const icon = CONNECTORS[subtype].icon;
    return {
      value: subtype,
      label: (
        <>
          {icon}
          {' '}
          {upperfirst(subtype)}
        </>
      ),
    };
  });

  const descConnectors = useMemo<SelectDescriptionByConnectorType[]>(() => {
    if (selectedConnectors.length) {
      return selectedConnectors.map(({ id, subtype, name }) => {
        const icon = CONNECTORS[subtype].icon;
        return { 
          value: `${id}#${name}`, 
          label: (
            <>
              {icon}
              {' '}
              {name}
            </>
          )
        };
      });
    }

    return [{ value: 'all', label: 'All' }]
  }, [selectedConnectors]);

  const handleUpload = ({ fileList: newFileList }: { fileList: UploadFile[] }) => {
    const updatedList = newFileList.map(item => {
      if (!item.url && item.originFileObj) {
        const blob = item.originFileObj;
        item.preview = URL.createObjectURL(blob);
        item.type = item.type;
      }

      return item;
    });
    
    setFileList(updatedList);

    return false;
  };

  const handlePreview = useCallback((item: UploadFile) => {
    setPreviewItem(item);
    setPreviewVisible(true);
  }, [setPreviewItem]);

  const handleDelete = (uid: string) => {
    const newList = fileList.filter(item => item.uid !== uid);
    setFileList(newList);

    message.success('File removed');
  };

  const onSelectedConnector = useCallback((conn: ConnectorType) => {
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

    const now = dayjs();
    const isToday = current.isSame(now, 'day');

    return {
      disabledHours: () =>
        isToday
          ? Array.from({ length: now.hour() }, (_, i) => i)
          : [],
      disabledMinutes: () =>
        isToday && current.hour() === now.hour()
          ? Array.from({ length: now.minute() }, (_, i) => i)
          : [],
    };
  }

  const onChangeSelectedDesFollow = (type: string, values: Array<string>) => {
    const newValues = values.map((val) => {
      if (val.indexOf('#') > -1) {
        const [id] = val.split('#');

        return id;
      }

      return val;
    });

    setSelectedFollowDes({
      values: newValues,
      type,
    })
  };

  const onChangeDescription = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { value } = e.target;
    setDescription(value);
  }

  const onUpdateCustomDescription = () => {
    const keys = selectedFollowDes.values;
    const descriptionMaps = { ...descriptionByFollow };
    keys.forEach((key) => {
      (descriptionMaps as Record<string, string>)[key] = cusDescription;
    });

    setDescriptionByFollow(descriptionMaps);
  }  

  const onFinish = async ({ isSchedule }: { isSchedule: boolean }) => {
    const userId = session?.user.id;
    if (!userId) {
      message.error('User not found');

      return;
    }

    const response = await fetch(`/api/s3-credentials?userId=${userId}`, { next: { revalidate: 3600 }});
    const creds = await response.json();
    const s3 = s3Client(creds);
    
    const uploadId = uuidv4();

    const fileUploads: PostFileType[] = fileList.map(({ name, type, size }) => ({
      name,
      type: mapMimeToSupported(type),
      size: typeof size === 'number' ? size : undefined,
    }));
    await Promise.all(fileList.map(async ({ name, originFileObj, type }) => {
      const path = `${userId}/${uploadId}/${name}`;

      const arrayBuffer = originFileObj ? await originFileObj.arrayBuffer() : undefined;

      if (!arrayBuffer) return;

      const body = new Uint8Array(arrayBuffer);

      const uploadParams = new PutObjectCommand({
        Bucket: `social-doors-post-${ENV}`,
        Key: path,
        Body: body,
        ContentType: type,
      });

      try {
        await s3.send(uploadParams);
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

    const connectorMatching: PostConnectorMapType = {};
    for (const { id, platformId } of selectedConnectors) {
      connectorMatching[id] = {
        status: CONNECTOR_POST_STATUS.PROCCESSING,
        platformId,
      };
    }
    
    const payload = {
      connectors: connectorMatching,
      description,
      customDescriptions: descriptionByFollow,
      scheduleTime: isSchedule && dateTimeSchedule ? dateTimeSchedule.format('YYYY-MM-DD HH:mm') : undefined,
      files: fileUploads,
      isSchedule,
      uploadId,
      userId,
    };

    await mutatePost(payload);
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
              {connectors.length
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
            <Row gutter={16}>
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
            }
            <Title level={4}>Files</Title>
            <DraggerFiles uploadProps={{
              multiple: true,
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
              /> 
            ): ''}
          </Space>
        </ConfigProvider>
      </Col>
      <Col span={8}>
        <Row style={{ justifyContent: 'space-around' }}>
          <Space>
            <Button
              disabled={!!isDisabledPost}
              style={{ backgroundColor: '#f2e8df', color: '#fb8159'}}
              onClick={() => onFinish({ isSchedule: false })}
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
            >
              Schedule
            </Button>
            <DatePicker
              defaultValue={dateTimeSchedule}
              showTime={{ format: 'HH:mm' }}
              format="YYYY-MM-DD HH:mm"
              onChange={(value) => setDateTimeSchedule(value)}
              disabledDate={(current) => current && current < dayjs().startOf('day')}
              disabledTime={disabledTime}
            />
          </Space>
        </Row>
      </Col>
      {contextHolderMessage}
    </Row>
  )
}
