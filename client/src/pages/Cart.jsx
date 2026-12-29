import { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  InputNumber,
  Select,
  Space,
  Typography,
  Tag,
  Popconfirm,
  Empty,
  Divider,
  message,
  Spin,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import DiscCover from '../components/DiscCover';
import { useAuth } from '../store/AuthContext';

const { Text, Title } = Typography;

export default function Cart() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [cart, setCart] = useState({ items: [], totalQuantity: 0, totalAmount: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getCart();
      setCart(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeQuantity = async (itemId, quantity) => {
    const data = await api.updateCartItem(itemId, { quantity });
    setCart(data);
  };

  const changeType = async (itemId, purchaseType) => {
    const data = await api.updateCartItem(itemId, { purchaseType });
    setCart(data);
  };

  const removeItem = async (itemId) => {
    const data = await api.removeCartItem(itemId);
    setCart(data);
    message.success('已移除');
  };

  const clearCart = async () => {
    const data = await api.clearCart();
    setCart(data);
  };

  const checkout = async () => {
    setSubmitting(true);
    try {
      const res = await api.createOrder();
      message.success('下单成功，已使用点卡结算');
      await refreshUser();
      setCart({ items: [], totalQuantity: 0, totalAmount: 0 });
      navigate('/orders');
      return res;
    } catch (e) {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: '光盘',
      dataIndex: 'disc',
      render: (disc) => (
        <Space>
          <div style={{ width: 56, height: 56, borderRadius: 8, overflow: 'hidden' }}>
            <DiscCover disc={disc} height={56} />
          </div>
          <div>
            <div style={{ fontWeight: 600 }}>{disc.nameCn}</div>
            <Space size={4}>
              <Tag color={disc.type === 'PS5' ? 'blue' : 'geekblue'}>{disc.type}</Tag>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {disc.manufacturer}
              </Text>
            </Space>
          </div>
        </Space>
      ),
    },
    {
      title: '购买方式',
      dataIndex: 'purchaseType',
      width: 150,
      render: (value, record) => (
        <Select
          value={value}
          style={{ width: 120 }}
          onChange={(v) => changeType(record.itemId, v)}
          options={[
            { value: 'new', label: `全新 ¥${record.disc.priceInfo.currentNewPrice}` },
            { value: 'secondHand', label: `二手 ¥${record.disc.priceInfo.secondHand}` },
          ]}
        />
      ),
    },
    {
      title: '单价',
      dataIndex: 'unitPrice',
      width: 100,
      render: (v) => <Text strong>¥{v}</Text>,
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      width: 130,
      render: (v, record) => (
        <InputNumber
          min={1}
          max={Math.max(1, record.disc.stock)}
          value={v}
          onChange={(val) => changeQuantity(record.itemId, val || 1)}
        />
      ),
    },
    {
      title: '小计',
      dataIndex: 'subtotal',
      width: 110,
      render: (v) => <Text strong style={{ color: '#ff4d4f' }}>¥{v}</Text>,
    },
    {
      title: '操作',
      width: 90,
      render: (_, record) => (
        <Popconfirm title="确认移除该商品？" onConfirm={() => removeItem(record.itemId)}>
          <Button type="link" danger>
            移除
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="page-container">
      <Title level={4} style={{ marginTop: 0 }}>
        我的购物车
      </Title>

      <Spin spinning={loading}>
        {cart.items.length === 0 ? (
          <Card>
            <Empty description="购物车还是空的">
              <Button type="primary" onClick={() => navigate('/')}>
                去逛逛
              </Button>
            </Empty>
          </Card>
        ) : (
          <>
            <Card styles={{ body: { padding: 0 } }}>
              <Table
                rowKey="itemId"
                columns={columns}
                dataSource={cart.items}
                pagination={false}
                scroll={{ x: 760 }}
              />
            </Card>

            <Card style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <Space>
                  <Popconfirm title="确认清空购物车？" onConfirm={clearCart}>
                    <Button>清空购物车</Button>
                  </Popconfirm>
                  <Text type="secondary">共 {cart.totalQuantity} 件商品</Text>
                </Space>
                <Space size={16} align="center" wrap>
                  <div>
                    <Text type="secondary">合计：</Text>
                    <Text style={{ fontSize: 24, color: '#ff4d4f', fontWeight: 700 }}>
                      ¥{cart.totalAmount}
                    </Text>
                  </div>
                  <div>
                    <Text type="secondary">
                      点卡余额：{user?.points ?? 0} 点
                      {(user?.points ?? 0) < cart.totalAmount ? (
                        <Text type="danger">（不足）</Text>
                      ) : null}
                    </Text>
                  </div>
                  <Button
                    type="primary"
                    size="large"
                    loading={submitting}
                    onClick={checkout}
                    disabled={cart.items.length === 0}
                  >
                    使用点卡结算
                  </Button>
                  {(user?.points ?? 0) < cart.totalAmount ? (
                    <Button onClick={() => navigate('/recharge')}>去充值</Button>
                  ) : null}
                </Space>
              </div>
              <Divider style={{ margin: '12px 0 0' }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                提示：结算将扣除等额点卡余额（1 点 = 1 元）。
              </Text>
            </Card>
          </>
        )}
      </Spin>
    </div>
  );
}
