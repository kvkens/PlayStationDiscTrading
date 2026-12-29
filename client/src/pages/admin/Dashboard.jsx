import { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Typography, Spin } from 'antd';
import {
  UserOutlined,
  PlaySquareOutlined,
  FileTextOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import api from '../../api';

const { Title } = Typography;

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .stats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: '注册用户数', value: stats?.userCount ?? 0, icon: <UserOutlined />, color: '#2b5cff' },
    { title: '光盘总数', value: stats?.discCount ?? 0, icon: <PlaySquareOutlined />, color: '#52c41a' },
    { title: '在售光盘', value: stats?.onShelfCount ?? 0, icon: <PlaySquareOutlined />, color: '#13c2c2' },
    { title: '订单总数', value: stats?.orderCount ?? 0, icon: <FileTextOutlined />, color: '#fa8c16' },
    { title: '累计成交点数', value: stats?.totalSalesPoints ?? 0, icon: <RiseOutlined />, color: '#eb2f96' },
  ];

  return (
    <div>
      <Title level={4} style={{ marginTop: 0 }}>
        数据概览
      </Title>
      <Spin spinning={loading}>
        <Row gutter={[16, 16]}>
          {cards.map((c) => (
            <Col key={c.title} xs={24} sm={12} md={8} lg={6}>
              <Card>
                <Statistic
                  title={c.title}
                  value={c.value}
                  prefix={<span style={{ color: c.color }}>{c.icon}</span>}
                  valueStyle={{ color: c.color }}
                />
              </Card>
            </Col>
          ))}
        </Row>
      </Spin>
    </div>
  );
}
