'use client'

import { InboxOutlined } from "@ant-design/icons";
import type { UploadProps, UploadFile } from 'antd';
import { Col, Input, Row, Typography, Upload, Button, message, Space, DatePicker, Select, ConfigProvider } from "antd";
import React, { useCallback, useMemo, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import upperfirst from 'lodash.upperfirst';
import { v4 as uuidv4 } from 'uuid';

import ListFiles from "./listFile";
import { ConnectorType, ENV, SUPPORT_CONNECTOR } from "@/const/settings";
import AvatarConnector from "@/components/AvatarConnector";
import { CONNECTORS } from "@/app/connectors/const";
import { mutatePost } from "@/actions/post";
import { s3ClientFE } from "@/app/lib/s3/s3Client";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { uploadFile } from "@/app/lib/s3/utils";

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

type DescConnectorType = { value: SUPPORT_CONNECTOR | 'all', label: React.ReactNode | string };
type DescConnector = { value: string, label: React.ReactNode | string };
type CustomDescriptionType = Record<SUPPORT_CONNECTOR | string, string>;

export default function CreatePostView({ connectors }: { connectors: ConnectorType[] }) {
  const currentDate: Dayjs = dayjs();

  const [selectedConnectors, setSelectedConnectors] = useState<ConnectorType[]>([]);
  const [dateTimeSchedule, setDateTimeSchedule] = useState<Dayjs>(currentDate);
  const [loading, setLoading] = useState(false);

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
  
  const descConnectorTypes: DescConnectorType[] = Array.from(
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

  const descConnectors = useMemo<DescConnector[]>(() => {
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
    setLoading(true);
    // TODO: replace with actual authenticated user id when auth is wired
    const userId = 'longvu97';

    try {
      // const response = await fetch(`/api/s3-credentials?userId=${userId}`, { next: { revalidate: 3600 }});
      // const creds = await response.json();
      // const s3 = s3ClientFE(creds);
      
      const uploadId = uuidv4();
      const bucketName = `social-doors-post-${ENV}`;
      console.log({ fileList });
      
      const files = fileList.map(({ name, type, size }) => ({ name, type, size }));
      // await Promise.all(fileList.map(async ({ name, originFileObj, type }) => {
      //   const path = `${userId}/${uploadId}/${name}`;

      //   const arrayBuffer = originFileObj ? await originFileObj.arrayBuffer() : undefined;

      //   if (!arrayBuffer) return;

      //   const body = new Uint8Array(arrayBuffer);

      //   try {
      //     await uploadFile(s3, {
      //       Bucket: bucketName,
      //       Key: path,
      //       Body: body,
      //       ContentType: type,
      //     })
      //   } catch (err: unknown) {
      //     if (err instanceof Error && err.name === 'ExpiredToken') {
      //       console.log('Your upload session has expired. Please refresh and try again.');
      //     } else if (err instanceof Error) {
      //       console.log('Upload failed: ' + (err.message || 'Unknown error'));
      //     } else {
      //       console.log('Upload failed due to an unknown error');
      //     }
      //     throw err;
      //   }
      // }));
      
      const payload = {
        connectorIds: selectedConnectors.map(({ id }) => id),
        description,
        customDescriptions: descriptionByFollow,
        scheduleTime: isSchedule && dateTimeSchedule ? dateTimeSchedule.format('YYYY-MM-DD HH:mm') : undefined,
        files,
        isSchedule,
        uploadId: "9bf1339e-a2b4-4cb1-b4f0-d08d6e8718a4",
        userId,
      };

      await mutatePost(payload);

      message.success('Post successfully')
    } catch (error: unknown) {
      console.log('post', error);
      
      message.error('Post failed!');
    } finally {
      setLoading(false)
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
          <Space direction="vertical" size="small">
            <Row gutter={16}>
              <Col><Title level={4}>Connectors</Title></Col>
              <Col>
                
                  {selectedConnectors.length === connectors.length
                    ? <Button onClick={() => setSelectedConnectors([])}>Discard All</Button> 
                    : <Button onClick={() => setSelectedConnectors(connectors)}>Select all</Button>
                  }
              </Col>
            </Row>
            <Space size={28} direction="horizontal">
              <ListConnector
                connectors={connectors}
                onSelectedConnector={onSelectedConnector}
                selectedConnectors={selectedConnectors}
              />
            </Space>
            <Title level={4}>Description</Title>
            <TextArea
              placeholder="Enter description"
              maxLength={3000}
              showCount
              style={{ height: 150 }}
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
                  style={{ height: 150 }}
                  onChange={(e) => setCusDescription(e.target.value)}
                  defaultValue={cusDescription}
                /> : '' 
            }
            
            <Title level={4}>Files</Title>
            <DraggerFiles uploadProps={{
              multiple: true,
              accept: 'video/*,image/*',
              beforeUpload: () => false,
              fileList: fileList,
              onChange: handleUpload,
              showUploadList: false,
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
    </Row>
  )
}
