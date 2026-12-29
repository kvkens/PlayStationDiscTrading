import { useEffect, useState, useCallback } from 'react';
import { Row, Col, Input, Select, Space, Empty, Pagination, Spin, Card, Typography } from 'antd';
import api from '../api';
import DiscCard from '../components/DiscCard';
import useIsMobile from '../hooks/useIsMobile';

const { Title, Text } = Typography;

const PAGE_SIZE = 12;

export default function Home() {
  const isMobile = useIsMobile();
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('new');
  const [categories, setCategories] = useState([]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listDiscs({
        page,
        pageSize: PAGE_SIZE,
        keyword,
        type,
        category,
        sort,
      });
      setList(data.list || []);
      setTotal(data.total || 0);
    } catch (e) {
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, keyword, type, category, sort]);

  useEffect(() => {
    api
      .getCategories()
      .then((data) => setCategories(data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  return (
    <>
      {/* 顶部横幅 */}
      <div className="hero">
        <div className="page-container" style={{ padding: '0 16px' }}>
          <Title level={2} className="hero-title" style={{ color: '#fff', margin: 0 }}>
            PlayStation 光盘交易平台
          </Title>
          <Text className="hero-sub" style={{ color: 'rgba(255,255,255,0.85)' }}>
            PS4 / PS5 正版光盘 · 全新与二手交易 · 点卡结算，1 点 = 1 元
          </Text>
        </div>
      </div>

      <div className="page-container">
        <Card style={{ marginBottom: 20 }} styles={{ body: { padding: 16 } }}>
          <Space wrap size={12} style={{ width: '100%' }}>
            <Input.Search
              allowClear
              placeholder="搜索中文名 / 英文名 / 编号 / 厂商"
              style={{ width: isMobile ? '100%' : 320 }}
              onSearch={(v) => {
                setPage(1);
                setKeyword(v.trim());
              }}
              enterButton
            />
            <Select
              value={type}
              style={{ width: isMobile ? '100%' : 130 }}
              onChange={(v) => {
                setPage(1);
                setType(v);
              }}
              options={[
                { value: '', label: '全部类型' },
                { value: 'PS4', label: 'PS4 光盘' },
                { value: 'PS5', label: 'PS5 光盘' },
              ]}
            />
            <Select
              value={category}
              style={{ width: isMobile ? '100%' : 160 }}
              onChange={(v) => {
                setPage(1);
                setCategory(v);
              }}
              options={[
                { value: '', label: '全部分类' },
                ...categories.map((c) => ({ value: c, label: c })),
              ]}
            />
            <Select
              value={sort}
              style={{ width: isMobile ? '100%' : 150 }}
              onChange={setSort}
              options={[
                { value: 'new', label: '最新上架' },
                { value: 'sales', label: '销量优先' },
                { value: 'priceAsc', label: '价格从低到高' },
                { value: 'priceDesc', label: '价格从高到低' },
              ]}
            />
            <Text type="secondary">共 {total} 款光盘</Text>
          </Space>
        </Card>

        <Spin spinning={loading}>
          {list.length === 0 && !loading ? (
            <Empty description="暂无光盘商品" style={{ padding: '60px 0' }} />
          ) : (
            <Row gutter={[16, 16]}>
              {list.map((disc) => (
                <Col key={disc.id} xs={12} sm={12} md={8} lg={6}>
                  <DiscCard disc={disc} />
                </Col>
              ))}
            </Row>
          )}
        </Spin>

        {total > PAGE_SIZE ? (
          <div style={{ textAlign: 'center', marginTop: 24 }}>
            <Pagination
              current={page}
              pageSize={PAGE_SIZE}
              total={total}
              showSizeChanger={false}
              onChange={setPage}
            />
          </div>
        ) : null}
      </div>
    </>
  );
}
