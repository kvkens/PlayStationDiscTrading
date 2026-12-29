// 光盘封面（无图片时展示渐变占位）
export default function DiscCover({ disc, height = 200, className = '', style = {} }) {
  if (disc?.cover) {
    return (
      <img
        alt={disc.nameCn}
        src={disc.cover}
        className={className}
        style={{ width: '100%', height, objectFit: 'cover', display: 'block', ...style }}
      />
    );
  }
  return (
    <div
      className={`cover-fallback ${className}`}
      style={{ height, ...style }}
    >
      <div>
        <div style={{ fontSize: 16 }}>{disc?.nameCn}</div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>{disc?.type || ''}</div>
      </div>
    </div>
  );
}
