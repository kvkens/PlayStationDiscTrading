import { useState } from 'react';
import { Card, Form, Input, Button, Typography, Statistic, Row, Col, Alert, Divider, message } from 'antd';
import { GiftOutlined } from '@ant-design/icons';
import api from '../api';
import { useAuth } from '../store/AuthContext';

const { Title, Text } = Typography;

export default function Recharge() {
  const { user, refreshUser } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await api.redeemCard(values);
      await refreshUser();
      form.resetFields();
      message.success(`充值成功，获得 ${res.faceValue} 点`);
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Title level={4} style={{ marginTop: 0 }}>
        点卡充值
      </Title>

      <Row gutter={16}>
        <Col xs={24} md={10}>
          <Card>
            <Statistic
              title="当前点卡余额"
              value={user?.points ?? 0}
              suffix="点"
              valueStyle={{ color: '#2b5cff' }}
            />
            <Divider />
            <Text type="secondary">
              点卡余额用于购买光盘，1 点 = 1 元。输入点卡卡号与密码即可完成充值。
            </Text>
          </Card>
        </Col>

        <Col xs={24} md={14}>
          <Card title={<><GiftOutlined /> 兑换点卡</>}>
            <Alert
              type="info"
              showIcon
              message="如何获取点卡？"
              description="管理员可在「管理后台 → 点卡管理」批量生成点卡卡号与密码，用户在此输入即可充值。"
              style={{ marginBottom: 16 }}
            />
            <Form form={form} layout="vertical" onFinish={onFinish}>
              <Form.Item
                name="code"
                label="点卡卡号"
                rules={[{ required: true, message: '请输入点卡卡号' }]}
              >
                <Input size="large" placeholder="例如 PCXXXXXXXX" />
              </Form.Item>
              <Form.Item
                name="password"
                label="点卡密码"
                rules={[{ required: true, message: '请输入点卡密码' }]}
              >
                <Input size="large" placeholder="请输入密码" />
              </Form.Item>
              <Button type="primary" htmlType="submit" size="large" loading={loading} block>
                立即充值
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
