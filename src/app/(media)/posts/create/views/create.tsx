'use client'

import { InboxOutlined } from "@ant-design/icons";
import type { UploadProps, UploadFile } from 'antd';
import { Col, Form, Input, Row, Typography, Upload, Button, message, Space, DatePicker, Select, ConfigProvider } from "antd";
import React, { useCallback, useMemo, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import upperfirst from 'lodash.upperfirst';

import ListFiles from "./listFile";
import { ConnectorType, SUPPORT_CONNECTOR } from "@/const/settings";
import AvatarConnector from "@/components/AvatarConnector";
import { CONNECTORS } from "@/app/connectors/const";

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
    const icon = CONNECTORS[subtype].icon;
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

export default function CreatePostView({ connectors }: { connectors: ConnectorType[] }) {
  const currentDate: Dayjs = dayjs();
  const [form] = Form.useForm();

  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewItem, setPreviewItem] = useState<UploadFile | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [selectedConnectors, setSelectedConnectors] = useState<ConnectorType[]>([]);
  const [dateTimeSchedule, setDateTimeSchedule] = useState<Dayjs>(currentDate);
  
  const descConnectorTypes: DescConnectorType[] = [
    { value: 'all', label: 'All' },
    ...Array.from(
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
    }),
  ];

  const descConnectors = useMemo<DescConnector[]>(() => {
    if (selectedConnectors.length) {
      return [
        { value: 'all', label: 'All' },
        ...selectedConnectors.map(({ id, subtype, name }) => {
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
        })
      ];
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

  const handleChangeDescriptionByConnectorType = (value: { value: string; label: React.ReactNode }) => {

  };

  const handleChangeDescriptionByConnector = (value: { value: string; label: React.ReactNode }) => {

  };

  const onFinish = ({ isSchedule }: { isSchedule?: boolean }) => {
    /*
      selectedConnectors
      all description
      connector description
      account social description
      files
      datetime schedule
    */

    // const selectedConnectorIds = selectedConnectors.map(({ id }) => id);
    
  }

  return (
    <Row>
      <Col span={16}>
        <Space direction="vertical" size="small">
          <Row gutter={16}>
            <Col><Title level={4}>Connectors</Title></Col>
            <Col>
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
                {selectedConnectors.length === connectors.length
                  ? <Button onClick={() => setSelectedConnectors([])}>Discard All</Button> 
                  : <Button onClick={() => setSelectedConnectors(connectors)}>Select all</Button>
                }
              </ConfigProvider>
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
          <Row gutter={16}>
            <Col>
              <Title level={5}>Customer follow:</Title>
            </Col>
            <Col>
              <Select
                placeholder="By Type"
                showSearch
                style={{ width: 130 }}
                onChange={handleChangeDescriptionByConnectorType}
                options={descConnectorTypes}
              />
            </Col>
            <Col>
              <Select
                placeholder="By Connector"
                showSearch
                filterOption={(input: string, option?: { value?: string }) =>
                  (option?.value ? option.value.toLowerCase() : '').includes(input.toLowerCase())
                }
                style={{ width: 200 }}
                onChange={handleChangeDescriptionByConnector}
                options={descConnectors}
              />
            </Col>
          </Row>
          <TextArea
            placeholder="Enter description"
            maxLength={3000}
            showCount
            style={{ height: 150 }}
          />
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
      </Col>
      <Col span={8}>
        <Row style={{ justifyContent: 'space-around' }}>
          <Space>
            <Button
              style={{ backgroundColor: '#f2e8df', color: '#fb8159'}}
              onClick={() => onFinish({})}
            >
              Post Now
            </Button>
            <Button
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
    </Row>
  )
}
