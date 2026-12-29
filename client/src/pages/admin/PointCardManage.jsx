import { useEffect, useState, useCallback } from 'react';
import {
  Table,
  Button,
  Space,
  Tag,
  Modal,
  Form,
  InputNumber,
  Typography,
  message,
  Select,
  Input,
  Alert,
} from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../../api';

const { Title, Text } = Typography;

export default function PointCardManage() {
  const [form] = Form.useForm();
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState([]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listCards({ page, pageSize, status });
      setList(data.list || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, status]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openGenerate = () => {
    form.resetFields();
    form.setFieldsValue({ count: 10, faceValue: 500 });
    setGenerated([]);
    setModalOpen(true);
  };

  const generate = async () => {
    const values = await form.validateFields();
    setGenerating(true);
    try {
      const created = await api.generateCards(values);
      setGenerated(created);
      message.success(`已生成 ${created.length} 张点卡`);
      fetchList();
    } finally {
      setGenerating(false);
    }
  };

  const columns = [
    { title: '卡号', dataIndex: 'code', width: 180 },
    { title: '密码', dataIndex: 'password', width: 120 },
    {
      title: '面值',
      dataIndex: 'faceValue',
      width: 100,
      render: (v) => <Text strong>{v} 点</Text>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (v) => (v === 'used' ? <Tag>已使用</Tag> : <Tag color="green">未使用</Tag>),
    },
    {
      title: '使用者',
      dataIndex: 'usedBy',
      width: 140,
      render: (u) => (u ? u.nickname || u.username : '-'),
    },
    {
      title: '使用时间',
      dataIndex: 'usedAt',
      width: 180,
      render: (v) => (v ? dayjs(v).format('YYYY-MM-DD HH:mm:ss') : '-'),
    },
    {
      title: '生成时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (v) => dayjs(v).format('YYYY-MM-DD HH:mm:ss'),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <Title level={4} style={{ margin: 0 }}>
          点卡管理
        </Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchList}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openGenerate}>
            批量生成点卡
          </Button>
        </Space>
      </div>

      <Space style={{ marginBottom: 16 }}>
        <Select
          value={status}
          style={{ width: 140 }}
          onChange={(v) => {
            setPage(1);
            setStatus(v);
          }}
          options={[
            { value: '', label: '全部状态' },
            { value: 'unused', label: '未使用' },
            { value: 'used', label: '已使用' },
          ]}
        />
      </Space>

      <Table
        rowKey="_id"
        loading={loading}
        columns={columns}
        dataSource={list}
        scroll={{ x: 900 }}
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

      <Modal
        title="批量生成点卡"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={
          <Space>
            <Button onClick={() => setModalOpen(false)}>关闭</Button>
            <Button type="primary" loading={generating} onClick={generate}>
              生成
            </Button>
          </Space>
        }
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="faceValue" label="每张面值（点）" rules={[{ required: true, message: '请输入面值' }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="count" label="生成数量" rules={[{ required: true, message: '请输入数量' }]}>
            <InputNumber min={1} max={100} style={{ width: '100%' }} />
          </Form.Item>
        </Form>

        {generated.length > 0 ? (
          <Alert
            type="success"
            message="生成结果（请及时保存，密码仅显示一次）"
            description={
              <div style={{ maxHeight: 200, overflow: 'auto', fontFamily: 'monospace', fontSize: 12 }}>
                {generated.map((c) => (
                  <div key={c._id}>
                    {c.code} / {c.password} （{c.faceValue} 点）
                  </div>
                ))}
              </div>
            }
          />
        ) : null}
      </Modal>
    </div>
  );
}
