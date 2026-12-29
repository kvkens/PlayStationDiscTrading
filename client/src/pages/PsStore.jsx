import { useCallback, useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { Button, Card, Col, Empty, Pagination, Row, Space, Spin, Tag, Typography, message } from 'antd';
import { ReloadOutlined, SyncOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';
import { useAuth } from '../store/AuthContext';
import useIsMobile from '../hooks/useIsMobile';

const { Text, Title } = Typography;

const PAGE_SIZE = 24;

// 栏目定义（与后端 psstore.service.js 保持一致）
const TABS = {
  deals: { label: '最新打折', desc: 'PlayStation Store 港服当前正在打折的游戏' },
  new: { label: '最新游戏', desc: 'PlayStation Store 港服最新推出的游戏' },
  preorder: { label: '预购', desc: 'PlayStation Store 港服开放预购的游戏' },
  all: { label: '全部游戏', desc: 'PlayStation Store 港服全部 PS5 游戏' },
};

function ProductCard({ item, isMobile }) {
  const hasDiscount =
    item.discountedPrice && item.basePrice && item.discountedPrice !== item.basePrice;

  return (
    <Card
      hoverable
      styles={{ body: { padding: isMobile ? 10 : 12 } }}
      cover={
        <div
          style={{
            height: isMobile ? 168 : 216,
            background: '#f5f5f5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <Text type="secondary">暂无封面</Text>
          )}
        </div>
      }
      onClick={() => window.open(item.storeUrl, '_blank', 'noopener')}
    >
      <div style={{ fontWeight: 600, fontSize: isMobile ? 13 : 14, minHeight: 40 }}>
        {item.name}
      </div>

      <Space size={4} style={{ marginTop: 6 }} wrap>
        {(item.platforms || []).map((p) => (
          <Tag key={p} color="blue" style={{ marginInlineEnd: 0 }}>
            {p}
          </Tag>
        ))}
        {item.classification ? (
          <Tag style={{ marginInlineEnd: 0 }}>{item.classification}</Tag>
        ) : null}
      </Space>

      <div
        style={{
          marginTop: 8,
          display: 'flex',
          alignItems: 'baseline',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        {item.isFree ? (
          <span style={{ fontSize: 16, fontWeight: 700, color: '#52c41a' }}>免费</span>
        ) : hasDiscount ? (
          <>
            <span className="price-discount" style={{ fontSize: 16 }}>
              {item.discountedPrice}
            </span>
            <span className="price-original">{item.basePrice}</span>
            {item.discountText ? (
              <Tag color="red" style={{ marginInlineEnd: 0 }}>
                {item.discountText}
              </Tag>
            ) : null}
          </>
        ) : (
          <span style={{ fontSize: 16, fontWeight: 700, color: '#2b5cff' }}>
            {item.basePrice || '—'}
          </span>
        )}
      </div>
    </Card>
  );
}

export default function PsStore() {
  const { tab } = useParams();
  const isMobile = useIsMobile();
  const { user } = useAuth();

  const [meta, setMeta] = useState({});
  const [list, setList] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const current = TABS[tab];

  const loadMeta = useCallback(async () => {
    try {
      const data = await api.psTabs();
      const map = {};
      (data || []).forEach((t) => {
        map[t.key] = t;
      });
      setMeta(map);
    } catch (e) {
      setMeta({});
    }
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.psList({ tab, page, pageSize: PAGE_SIZE });
      setList(data.list || []);
      setTotal(data.total || 0);
    } catch (e) {
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [tab, page]);

  useEffect(() => {
    setPage(1);
    loadMeta();
  }, [tab, loadMeta]);

  useEffect(() => {
    if (current) loadList();
  }, [current, loadList]);

  if (!current) return <Navigate to="/psstore/deals" replace />;

  const info = meta[tab] || {};

  const onSync = async () => {
    setSyncing(true);
    try {
      const res = await api.psSync({ tab });
      message.success(res?.count != null ? `已更新 ${res.count} 条` : '已同步');
      await Promise.all([loadMeta(), loadList()]);
    } catch (e) {
      // 错误提示已由 http 拦截器统一处理
    } finally {
      setSyncing(false);
    }
  };

  return (
    <>
      <div className="hero">
        <div className="page-container" style={{ padding: '0 16px' }}>
          <Title level={2} className="hero-title" style={{ color: '#fff', margin: 0 }}>
            {current.label}
          </Title>
          <Text className="hero-sub" style={{ color: 'rgba(255,255,255,0.85)' }}>
            {current.desc} · 数据来自 PlayStation Store 港服
          </Text>
        </div>
      </div>

      <div className="page-container">
        <Card style={{ marginBottom: 20 }} styles={{ body: { padding: 16 } }}>
          <Space wrap size={12} style={{ width: '100%', justifyContent: 'space-between' }}>
            <Space wrap size={12}>
              <Text type="secondary">
                共 {total} 款 · 每页 {PAGE_SIZE} 条
              </Text>
              <Text type="secondary">
                最近更新：{info.lastSyncedAt ? dayjs(info.lastSyncedAt).format('YYYY-MM-DD HH:mm') : '尚未同步'}
              </Text>
            </Space>
            {user?.role === 'admin' ? (
              <Button
                type="primary"
                icon={syncing ? <SyncOutlined spin /> : <ReloadOutlined />}
                loading={syncing}
                onClick={onSync}
              >
                刷新数据
              </Button>
            ) : null}
          </Space>
        </Card>

        <Spin spinning={loading}>
          {list.length === 0 && !loading ? (
            <Empty
              description={
                user?.role === 'admin' ? '暂无数据，请点击“刷新数据”抓取' : '暂无数据，请联系管理员刷新'
              }
              style={{ padding: '60px 0' }}
            />
          ) : (
            <Row gutter={[16, 16]}>
              {list.map((item) => (
                <Col key={item.id} xs={12} sm={12} md={8} lg={6}>
                  <ProductCard item={item} isMobile={isMobile} />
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
