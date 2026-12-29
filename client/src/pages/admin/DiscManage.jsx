import { useEffect, useState, useCallback } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Modal,
  Form,
  DatePicker,
  InputNumber,
  Typography,
  Popconfirm,
  message,
  Image,
} from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../../api';
import DiscCover from '../../components/DiscCover';
import { CoverUpload, ImagesUpload } from '../../components/UploadField';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const emptyPrices = { original: 0, secondHand: 0, discount: 0, discountRange: null };

export default function DiscManage() {
  const [form] = Form.useForm();
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listDiscs({ page, pageSize, keyword, type, status });
      setList(data.list || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, keyword, type, status]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ type: 'PS5', status: 'on', stock: 1, prices: { ...emptyPrices } });
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      nameCn: record.nameCn,
      nameEn: record.nameEn,
      type: record.type,
      manufacturer: record.manufacturer,
      code: record.code,
      category: record.category,
      region: record.region,
      language: record.language,
      releaseDate: record.releaseDate ? dayjs(record.releaseDate) : null,
      description: record.description,
      cover: record.cover,
      images: record.images || [],
      stock: record.stock,
      status: record.status,
      prices: {
        original: record.prices?.original || 0,
        secondHand: record.prices?.secondHand || 0,
        discount: record.prices?.discount || 0,
        discountRange:
          record.prices?.discountStart && record.prices?.discountEnd
            ? [dayjs(record.prices.discountStart), dayjs(record.prices.discountEnd)]
            : null,
      },
    });
    setModalOpen(true);
  };

  const submit = async () => {
    const values = await form.validateFields();
    const payload = {
      nameCn: values.nameCn,
      nameEn: values.nameEn,
      type: values.type,
      manufacturer: values.manufacturer,
      code: values.code,
      category: values.category,
      region: values.region,
      language: values.language,
      releaseDate: values.releaseDate ? values.releaseDate.toISOString() : null,
      description: values.description,
      cover: values.cover || '',
      images: values.images || [],
      stock: values.stock || 0,
      status: values.status || 'on',
      prices: {
        original: values.prices?.original || 0,
        secondHand: values.prices?.secondHand || 0,
        discount: values.prices?.discount || 0,
        discountStart: values.prices?.discountRange?.[0]?.toISOString() || null,
        discountEnd: values.prices?.discountRange?.[1]?.toISOString() || null,
      },
    };

    setSaving(true);
    try {
      if (editing) {
        await api.updateDisc(editing.id, payload);
        message.success('更新成功');
      } else {
        await api.createDisc(payload);
        message.success('新增成功');
      }
      setModalOpen(false);
      fetchList();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    await api.deleteDisc(id);
    message.success('删除成功');
    fetchList();
  };

  const columns = [
    {
      title: '封面',
      dataIndex: 'cover',
      width: 76,
      render: (_, record) => (
        <div style={{ width: 56, height: 56, borderRadius: 8, overflow: 'hidden' }}>
          {record.cover ? (
            <Image src={record.cover} width={56} height={56} style={{ objectFit: 'cover' }} preview={false} />
          ) : (
            <DiscCover disc={record} height={56} />
          )}
        </div>
      ),
    },
    {
      title: '光盘信息',
      dataIndex: 'nameCn',
      render: (_, record) => (
        <div>
          <div style={{ fontWeight: 600 }}>{record.nameCn}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.nameEn}
          </Text>
        </div>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 80,
      render: (v) => <Tag color={v === 'PS5' ? 'blue' : 'geekblue'}>{v}</Tag>,
    },
    { title: '编号', dataIndex: 'code', width: 110 },
    { title: '厂商', dataIndex: 'manufacturer', width: 160, ellipsis: true },
    { title: '类型说明', dataIndex: 'category', width: 110 },
    {
      title: '价格（原价 / 二手 / 折后）',
      width: 200,
      render: (_, r) => (
        <Space direction="vertical" size={0}>
          <Text>原价 ¥{r.prices?.original ?? 0}</Text>
          <Text type="secondary">二手 ¥{r.prices?.secondHand ?? 0}</Text>
          <Text type={r.priceInfo?.discountActive ? 'danger' : 'secondary'}>
            折后 ¥{r.prices?.discount ?? 0}
            {r.priceInfo?.discountActive ? '（生效中）' : ''}
          </Text>
        </Space>
      ),
    },
    { title: '库存', dataIndex: 'stock', width: 70 },
    { title: '销量', dataIndex: 'sales', width: 70 },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      render: (v) => (v === 'on' ? <Tag color="green">上架</Tag> : <Tag>下架</Tag>),
    },
    {
      title: '操作',
      width: 130,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除该光盘？" onConfirm={() => remove(record.id)}>
            <Button type="link" size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <Title level={4} style={{ margin: 0 }}>
          光盘维护
        </Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchList}>
            刷新
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            新增光盘
          </Button>
        </Space>
      </div>

      <Space wrap style={{ marginBottom: 16 }}>
        <Input.Search
          allowClear
          placeholder="搜索名称 / 编号 / 厂商"
          style={{ width: 260 }}
          onSearch={(v) => {
            setPage(1);
            setKeyword(v.trim());
          }}
          enterButton
        />
        <Select
          value={type}
          style={{ width: 130 }}
          onChange={(v) => {
            setPage(1);
            setType(v);
          }}
          options={[
            { value: '', label: '全部类型' },
            { value: 'PS4', label: 'PS4' },
            { value: 'PS5', label: 'PS5' },
          ]}
        />
        <Select
          value={status}
          style={{ width: 130 }}
          onChange={(v) => {
            setPage(1);
            setStatus(v);
          }}
          options={[
            { value: 'all', label: '全部状态' },
            { value: 'on', label: '已上架' },
            { value: 'off', label: '已下架' },
          ]}
        />
      </Space>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={list}
        scroll={{ x: 1200 }}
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
        title={editing ? '编辑光盘' : '新增光盘'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={submit}
        confirmLoading={saving}
        width={760}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <div className="form-grid-2">
            <Form.Item name="nameCn" label="中文名称" rules={[{ required: true, message: '请输入中文名称' }]}>
              <Input placeholder="如：战神：诸神黄昏" />
            </Form.Item>
            <Form.Item name="nameEn" label="英文名称">
              <Input placeholder="如：God of War Ragnarok" />
            </Form.Item>
            <Form.Item name="type" label="光盘类型" rules={[{ required: true, message: '请选择类型' }]}>
              <Select
                options={[
                  { value: 'PS4', label: 'PS4' },
                  { value: 'PS5', label: 'PS5' },
                ]}
              />
            </Form.Item>
            <Form.Item name="code" label="编号">
              <Input placeholder="如：ECAS-00001" />
            </Form.Item>
            <Form.Item name="manufacturer" label="厂商 / 发行商">
              <Input placeholder="如：Square Enix" />
            </Form.Item>
            <Form.Item name="category" label="类型说明（分类）">
              <Input placeholder="如：动作冒险 / 角色扮演" />
            </Form.Item>
            <Form.Item name="region" label="版本区域">
              <Input placeholder="如：港版 / 日版" />
            </Form.Item>
            <Form.Item name="language" label="语言">
              <Input placeholder="如：简体中文 / 英语" />
            </Form.Item>
            <Form.Item name="releaseDate" label="发售日期">
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="stock" label="库存" rules={[{ required: true, message: '请输入库存' }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="status" label="上架状态">
              <Select
                options={[
                  { value: 'on', label: '上架' },
                  { value: 'off', label: '下架' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item name="description" label="详细说明">
            <Input.TextArea rows={3} placeholder="游戏简介" />
          </Form.Item>

          <Form.Item name="cover" label="封面图片" valuePropName="value">
            <CoverUpload />
          </Form.Item>
          <Form.Item name="images" label="图集（最多 6 张）">
            <ImagesUpload />
          </Form.Item>

          <Title level={5}>价格设置</Title>
          <div className="form-grid-3">
            <Form.Item name={['prices', 'original']} label="原价（元）">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name={['prices', 'secondHand']} label="二手价（元）">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name={['prices', 'discount']} label="打折价（元）">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item
            name={['prices', 'discountRange']}
            label="打折价生效日期（起止，决定打折价当前是否生效）"
          >
            <RangePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
