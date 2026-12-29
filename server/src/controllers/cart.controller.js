const Cart = require('../models/Cart');
const Disc = require('../models/Disc');
const { effectivePrice } = require('../utils/price');
const { success } = require('../utils/response');

// 组装购物车返回结构（含价格明细与小计）
async function buildCart(cart) {
  const items = [];
  let totalQuantity = 0;
  let totalAmount = 0;

  for (const it of cart.items) {
    const disc = it.disc; // 已 populate
    if (!disc) continue; // 商品已删除则忽略
    const unitPrice = effectivePrice(disc.prices, it.purchaseType);
    const subtotal = unitPrice * it.quantity;
    totalQuantity += it.quantity;
    totalAmount += subtotal;
    items.push({
      itemId: String(it._id),
      quantity: it.quantity,
      purchaseType: it.purchaseType,
      unitPrice,
      subtotal,
      disc: disc.toClientJSON(),
    });
  }

  return { items, totalQuantity, totalAmount };
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

// 获取购物车
exports.get = async (ctx) => {
  const cart = await getOrCreateCart(ctx.state.user._id);
  await cart.populate('items.disc');
  success(ctx, await buildCart(cart));
};

// 加入购物车
exports.add = async (ctx) => {
  const { discId, purchaseType = 'new' } = ctx.request.body;
  const quantity = Math.max(1, Number(ctx.request.body.quantity) || 1);

  const disc = await Disc.findById(discId);
  if (!disc || disc.status !== 'on') ctx.throw(400, '光盘不存在或已下架');

  const cart = await getOrCreateCart(ctx.state.user._id);
  const exist = cart.items.find(
    (i) => String(i.disc) === String(discId) && i.purchaseType === purchaseType
  );
  if (exist) {
    exist.quantity += quantity;
  } else {
    cart.items.push({ disc: discId, quantity, purchaseType });
  }
  await cart.save();
  await cart.populate('items.disc');
  success(ctx, await buildCart(cart), '已加入购物车');
};

// 修改购物车内商品
exports.updateItem = async (ctx) => {
  const { itemId } = ctx.params;
  const cart = await getOrCreateCart(ctx.state.user._id);
  const item = cart.items.id(itemId);
  if (!item) ctx.throw(404, '购物车中不存在该商品');

  const { quantity, purchaseType } = ctx.request.body;
  if (quantity !== undefined) item.quantity = Math.max(1, Number(quantity));
  if (purchaseType !== undefined) item.purchaseType = purchaseType;

  await cart.save();
  await cart.populate('items.disc');
  success(ctx, await buildCart(cart), '已更新');
};

// 删除购物车内商品
exports.removeItem = async (ctx) => {
  const { itemId } = ctx.params;
  const cart = await getOrCreateCart(ctx.state.user._id);
  const item = cart.items.id(itemId);
  if (item) item.deleteOne();
  await cart.save();
  await cart.populate('items.disc');
  success(ctx, await buildCart(cart), '已移除');
};

// 清空购物车
exports.clear = async (ctx) => {
  const cart = await getOrCreateCart(ctx.state.user._id);
  cart.items = [];
  await cart.save();
  success(ctx, { items: [], totalQuantity: 0, totalAmount: 0 }, '已清空');
};
