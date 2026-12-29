import { useEffect, useState, useCallback } from 'react';
import { Table, Tag, Typography, Space, Select, Button, message, Popconfirm } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../../api';

const { Title, Text } = Typography;

export default function OrderManage() {
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.adminOrders({ page, pageSize, status });
      setList(data.list || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, status]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const cancel = async (id) => {
    await api.cancelOrder(id);
    message.success('订单已取消');
    fetchList();
  };

  const columns = [
    { title: '订单号', dataIndex: 'orderNo', width: 200 },
    {
      title: '用户',
      dataIndex: 'user',
      width: 140,
      render: (u) => (u ? u.nickname || u.username : '-'),
    },
    { title: '商品数', width: 90, render: (_, r) => r.items.length },
    {
      title: '支付点数',
      dataIndex: 'totalAmount',
      width: 110,
      render: (v) => <Text strong style={{ color: '#ff4d4f' }}>{v}</Text>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (v) => (v === 'paid' ? <Tag color="green">已支付</Tag> : <Tag>已取消</Tag>),
    },
    {
      title: '下单时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (v) => dayjs(v).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      width: 100,
      render: (_, r) =>
        r.status === 'paid' ? (
          <Popconfirm title="确认取消该订单？将退回点数与库存" onConfirm={() => cancel(r._id)}>
            <Button type="link" size="small" danger>
              取消订单
            </Button>
          </Popconfirm>
        ) : (
          '-'
        ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <Title level={4} style={{ margin: 0 }}>
          订单管理
        </Title>
        <Space>
          <Select
            value={status}
            style={{ width: 140 }}
            onChange={(v) => {
              setPage(1);
              setStatus(v);
            }}
            options={[
              { value: '', label: '全部状态' },
              { value: 'paid', label: '已支付' },
              { value: 'cancelled', label: '已取消' },
            ]}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchList}>
            刷新
          </Button>
        </Space>
      </div>

      <Table
        rowKey="_id"
        loading={loading}
        columns={columns}
        dataSource={list}
        scroll={{ x: 900 }}
        expandable={{
          expandedRowRender: (record) => (
            <Table
              rowKey={(r) => `${record._id}-${r.disc}`}
              size="small"
              pagination={false}
              dataSource={record.items}
              scroll={{ x: 540 }}
              columns={[
                { title: '光盘', dataIndex: 'nameCn' },
                {
                  title: '类型',
                  dataIndex: 'type',
                  width: 80,
                  render: (v) => <Tag color={v === 'PS5' ? 'blue' : 'geekblue'}>{v}</Tag>,
                },
                {
                  title: '购买方式',
                  dataIndex: 'purchaseType',
                  width: 100,
                  render: (v) => (v === 'secondHand' ? '二手' : '全新'),
                },
                { title: '单价', dataIndex: 'unitPrice', width: 90, render: (v) => `¥${v}` },
                { title: '数量', dataIndex: 'quantity', width: 70 },
                { title: '小计', dataIndex: 'subtotal', width: 90, render: (v) => `¥${v}` },
              ]}
            />
          ),
        }}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
      />
    </div>
  );
}
