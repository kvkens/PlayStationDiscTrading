import { useEffect, useState } from 'react';
import { Card, Table, Tag, Button, Typography, Empty, Popconfirm, Spin, Space, message } from 'antd';
import dayjs from 'dayjs';
import api from '../api';
import DiscCover from '../components/DiscCover';
import { useAuth } from '../store/AuthContext';

const { Title, Text } = Typography;

export default function Orders() {
  const { refreshUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.myOrders();
      setOrders(data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    await api.cancelOrder(id);
    message.success('订单已取消，点卡余额已退回');
    await refreshUser();
    load();
  };

  const itemColumns = [
    {
      title: '光盘',
      dataIndex: 'nameCn',
      render: (_, item) => (
        <Space>
          <div style={{ width: 44, height: 44, borderRadius: 6, overflow: 'hidden' }}>
            <DiscCover disc={item} height={44} />
          </div>
          <Space size={4}>
            <Text>{item.nameCn}</Text>
            <Tag color={item.type === 'PS5' ? 'blue' : 'geekblue'}>{item.type}</Tag>
          </Space>
        </Space>
      ),
    },
    {
      title: '购买方式',
      dataIndex: 'purchaseType',
      width: 110,
      render: (v) => (v === 'secondHand' ? <Tag color="orange">二手</Tag> : <Tag color="green">全新</Tag>),
    },
    { title: '单价', dataIndex: 'unitPrice', width: 90, render: (v) => `¥${v}` },
    { title: '数量', dataIndex: 'quantity', width: 70 },
    { title: '小计', dataIndex: 'subtotal', width: 100, render: (v) => <Text strong>¥{v}</Text> },
  ];

  return (
    <div className="page-container">
      <Title level={4} style={{ marginTop: 0 }}>
        我的订单
      </Title>

      <Spin spinning={loading}>
        {orders.length === 0 && !loading ? (
          <Card>
            <Empty description="暂无订单" />
          </Card>
        ) : (
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            {orders.map((order) => (
              <Card key={order._id}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  <Space size={16} wrap>
                    <Text strong>订单号：{order.orderNo}</Text>
                    <Text type="secondary">
                      下单时间：{dayjs(order.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                    </Text>
                    {order.status === 'paid' ? (
                      <Tag color="green">已支付</Tag>
                    ) : (
                      <Tag color="default">已取消</Tag>
                    )}
                  </Space>
                  <Space>
                    <Text>
                      支付点数：<Text strong style={{ color: '#ff4d4f' }}>{order.totalAmount}</Text>
                    </Text>
                    {order.status === 'paid' ? (
                      <Popconfirm
                        title="确认取消订单？点卡余额将原路退回"
                        onConfirm={() => cancel(order._id)}
                      >
                        <Button size="small">取消订单</Button>
                      </Popconfirm>
                    ) : null}
                  </Space>
                </div>
                <Table
                  style={{ marginTop: 12 }}
                  rowKey={(r) => `${order._id}-${r.disc}`}
                  columns={itemColumns}
                  dataSource={order.items}
                  pagination={false}
                  size="small"
                  scroll={{ x: 560 }}
                />
              </Card>
            ))}
          </Space>
        )}
      </Spin>
    </div>
  );
}
