/**
 * 价格计算：原价 / 二手价 / 日期打折价
 */

// 判断当前打折价是否处于有效期内
function isDiscountActive(prices, now = new Date()) {
  if (!prices) return false;
  const { discount, discountStart, discountEnd } = prices;
  if (!discount || discount <= 0) return false;
  if (!discountStart || !discountEnd) return false;
  const t = now.getTime();
  return t >= new Date(discountStart).getTime() && t <= new Date(discountEnd).getTime();
}

// 计算指定购买方式的成交单价（服务端权威计算）
function effectivePrice(prices, purchaseType = 'new', now = new Date()) {
  const p = prices || {};
  if (purchaseType === 'secondHand') {
    return Number(p.secondHand || 0);
  }
  return isDiscountActive(p, now) ? Number(p.discount || p.original || 0) : Number(p.original || 0);
}

// 生成给前端展示的价格信息
function buildPriceInfo(prices, now = new Date()) {
  const p = prices || {};
  const discountActive = isDiscountActive(p, now);
  return {
    original: Number(p.original || 0),
    secondHand: Number(p.secondHand || 0),
    discount: Number(p.discount || 0),
    discountStart: p.discountStart || null,
    discountEnd: p.discountEnd || null,
    discountActive,
    currentNewPrice: discountActive ? Number(p.discount || 0) : Number(p.original || 0),
  };
}

module.exports = { isDiscountActive, effectivePrice, buildPriceInfo };
