import { Card, Tag, Space, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import DiscCover from './DiscCover';
import useIsMobile from '../hooks/useIsMobile';

const { Text } = Typography;

export default function DiscCard({ disc }) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const info = disc.priceInfo || {};

  return (
    <Card
      hoverable
      styles={{ body: { padding: isMobile ? 10 : 12 } }}
      cover={<DiscCover disc={disc} height={isMobile ? 150 : 190} />}
      onClick={() => navigate(`/disc/${disc.id}`)}
    >
      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{disc.nameCn}</div>
      <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
        {disc.nameEn || disc.manufacturer || ' '}
      </Text>

      <div style={{ marginTop: 8 }}>
        <Tag color={disc.type === 'PS5' ? 'blue' : 'geekblue'}>{disc.type}</Tag>
        {disc.category ? <Tag>{disc.category}</Tag> : null}
        {disc.status === 'off' ? <Tag color="default">已下架</Tag> : null}
      </div>

      <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        {info.discountActive && info.discount > 0 ? (
          <>
            <span className="price-discount" style={{ fontSize: 18 }}>
              ¥{info.discount}
            </span>
            <span className="price-original">¥{info.original}</span>
            <Tag color="red" style={{ marginInlineEnd: 0 }}>限时折扣</Tag>
          </>
        ) : (
          <span style={{ fontSize: 18, fontWeight: 700, color: '#2b5cff' }}>¥{info.original}</span>
        )}
      </div>

      <Space size={4} style={{ marginTop: 4 }} wrap>
        <Text className="price-second" style={{ fontSize: 12 }}>
          二手 ¥{info.secondHand}
        </Text>
        <Text type="secondary" style={{ fontSize: 12 }}>
          · 库存 {disc.stock}
        </Text>
      </Space>
    </Card>
  );
}
