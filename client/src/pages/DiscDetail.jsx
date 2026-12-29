import { useEffect, useState } from 'react';
import {
  Row,
  Col,
  Card,
  Tag,
  Button,
  Radio,
  InputNumber,
  Divider,
  Descriptions,
  Spin,
  Space,
  Typography,
  Image,
  message,
} from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../api';
import DiscCover from '../components/DiscCover';
import useIsMobile from '../hooks/useIsMobile';
import { useAuth } from '../store/AuthContext';

const { Title, Text, Paragraph } = Typography;

export default function DiscDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const isMobile = useIsMobile();
  const [disc, setDisc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchaseType, setPurchaseType] = useState('new');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .getDisc(id)
      .then((data) => {
        setDisc(data);
        setActiveImage(data.cover || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const requireLogin = () => {
    if (!token) {
      message.warning('请先登录');
      navigate('/login', { state: { from: `/disc/${id}` } });
      return true;
    }
    return false;
  };

  const addToCart = async (goCart = false) => {
    if (requireLogin()) return;
    setAdding(true);
    try {
      await api.addToCart({ discId: id, quantity, purchaseType });
      message.success('已加入购物车');
      if (goCart) navigate('/cart');
    } catch (e) {
      // ignore
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!disc) {
    return (
      <div className="page-container">
        <Card>光盘不存在或已下架</Card>
      </div>
    );
  }

  const info = disc.priceInfo || {};
  const unitPrice = purchaseType === 'secondHand' ? info.secondHand : info.currentNewPrice;
  const gallery = [disc.cover, ...(disc.images || [])].filter(Boolean);

  return (
    <div className="page-container">
      <Card styles={{ body: { padding: isMobile ? 12 : 24 } }}>
        <Row gutter={[32, 24]}>
          <Col xs={24} md={10}>
            <div className="detail-cover">
              {activeImage ? (
                <Image src={activeImage} alt={disc.nameCn} width="100%" style={{ maxHeight: 420, objectFit: 'contain' }} />
              ) : (
                <DiscCover disc={disc} height={320} />
              )}
            </div>
            {gallery.length > 1 ? (
              <Space style={{ marginTop: 12 }} wrap>
                {gallery.map((url, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActiveImage(url)}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 8,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: activeImage === url ? '2px solid #2b5cff' : '1px solid #eee',
                    }}
                  >
                    <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </Space>
            ) : null}
          </Col>

          <Col xs={24} md={14}>
            <Space size={8} style={{ marginBottom: 8 }}>
              <Tag color={disc.type === 'PS5' ? 'blue' : 'geekblue'} style={{ fontSize: 14 }}>
                {disc.type}
              </Tag>
              {disc.category ? <Tag style={{ fontSize: 14 }}>{disc.category}</Tag> : null}
              {disc.status === 'off' ? <Tag color="default">已下架</Tag> : null}
              {info.discountActive && info.discount > 0 ? <Tag color="red">限时折扣中</Tag> : null}
            </Space>

            <Title level={3} style={{ marginTop: 0, marginBottom: 4 }}>
              {disc.nameCn}
            </Title>
            {disc.nameEn ? <Text type="secondary">{disc.nameEn}</Text> : null}

            <div style={{ background: '#fafafa', borderRadius: 10, padding: 16, marginTop: 16 }}>
              <Space direction="vertical" size={6} style={{ width: '100%' }}>
                <Text type="secondary">全新原价：<span className="price-original">¥{info.original}</span></Text>
                {info.discountActive && info.discount > 0 ? (
                  <Text>
                    折后价：
                    <span className="price-discount" style={{ fontSize: 22 }}> ¥{info.discount} </span>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      （{dayjs(info.discountStart).format('YYYY-MM-DD')} ~ {dayjs(info.discountEnd).format('YYYY-MM-DD')}）
                    </Text>
                  </Text>
                ) : null}
                <Text>
                  二手价：<span className="price-second" style={{ fontSize: 18 }}>¥{info.secondHand}</span>
                </Text>
              </Space>
            </div>

            <div style={{ margin: '18px 0' }}>
              <Text strong>购买方式：</Text>
              <Radio.Group
                value={purchaseType}
                onChange={(e) => setPurchaseType(e.target.value)}
                style={{ marginLeft: 12 }}
              >
                <Radio.Button value="new">
                  全新（¥{info.currentNewPrice}）
                </Radio.Button>
                <Radio.Button value="secondHand" disabled={!info.secondHand}>
                  二手（¥{info.secondHand}）
                </Radio.Button>
              </Radio.Group>
            </div>

            <Space size={16} align="center" wrap>
              <Text strong>数量：</Text>
              <InputNumber
                min={1}
                max={Math.max(1, disc.stock)}
                value={quantity}
                onChange={(v) => setQuantity(v || 1)}
              />
              <Text type="secondary">库存 {disc.stock} 件</Text>
            </Space>

            <div style={{ marginTop: 20 }}>
              <Space size={12} wrap>
                <Button
                  type="primary"
                  size="large"
                  loading={adding}
                  disabled={disc.stock <= 0 || disc.status === 'off'}
                  onClick={() => addToCart(false)}
                >
                  加入购物车
                </Button>
                <Button
                  danger
                  size="large"
                  disabled={disc.stock <= 0 || disc.status === 'off'}
                  onClick={() => addToCart(true)}
                >
                  立即购买
                </Button>
              </Space>
            </div>

            <Divider />

            <Descriptions column={isMobile ? 1 : 2} size="small" title="光盘信息">
              <Descriptions.Item label="厂商 / 发行商">{disc.manufacturer || '-'}</Descriptions.Item>
              <Descriptions.Item label="编号">{disc.code || '-'}</Descriptions.Item>
              <Descriptions.Item label="类型说明">{disc.category || '-'}</Descriptions.Item>
              <Descriptions.Item label="版本区域">{disc.region || '-'}</Descriptions.Item>
              <Descriptions.Item label="语言">{disc.language || '-'}</Descriptions.Item>
              <Descriptions.Item label="发售日期">
                {disc.releaseDate ? dayjs(disc.releaseDate).format('YYYY-MM-DD') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="累计销量">{disc.sales}</Descriptions.Item>
              <Descriptions.Item label="剩余库存">{disc.stock}</Descriptions.Item>
            </Descriptions>

            {disc.description ? (
              <>
                <Divider />
                <Title level={5}>游戏简介</Title>
                <Paragraph type="secondary" style={{ marginBottom: 0 }}>
                  {disc.description}
                </Paragraph>
              </>
            ) : null}
          </Col>
        </Row>
      </Card>
    </div>
  );
}
