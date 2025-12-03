'use client'

import { Row, Col, Typography } from 'antd';

const { Title } = Typography;

export default function MainView() {
  return (
    <Row gutter={16} justify="space-between" style={{ marginBottom: 12 }}>
      <Col>
        <Title style={{ marginBottom: 0 }} level={2}>Apps</Title>
      </Col>
    </Row>
  )
}
