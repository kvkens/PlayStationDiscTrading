const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Disc = require('../models/Disc');
const User = require('../models/User');
const { effectivePrice } = require('../utils/price');
const { success } = require('../utils/response');

function genOrderNo() {
  const d = new Date();
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  const rand = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `PS${stamp}${rand}`;
}

// 结算：用购物车下单，使用内部点卡余额支付
exports.create = async (ctx) => {
  const user = ctx.state.user;
  const cart = await Cart.findOne({ user: user._id }).populate('items.disc');
  if (!cart || cart.items.length === 0) ctx.throw(400, '购物车为空，无法下单');

  const items = [];
  let totalAmount = 0;

  for (const it of cart.items) {
    const disc = it.disc;
    if (!disc || disc.status !== 'on') ctx.throw(400, '购物车中存在已下架商品，请先移除');
    if (disc.stock < it.quantity) ctx.throw(400, `商品「${disc.nameCn}」库存不足`);

    const unitPrice = effectivePrice(disc.prices, it.purchaseType);
    const subtotal = unitPrice * it.quantity;
    totalAmount += subtotal;
    items.push({
      disc: disc._id,
      nameCn: disc.nameCn,
      nameEn: disc.nameEn,
      type: disc.type,
      cover: disc.cover,
      purchaseType: it.purchaseType,
      unitPrice,
      quantity: it.quantity,
      subtotal,
    });
  }

  // 点卡余额校验
  const dbUser = await User.findById(user._id);
  if (dbUser.points < totalAmount) {
    ctx.throw(400, `点卡余额不足，需 ${totalAmount} 点，当前 ${dbUser.points} 点，请先充值`);
  }

  // 扣减点卡余额
  dbUser.points -= totalAmount;
  await dbUser.save();

  // 扣减库存并累加销量
  for (const it of items) {
    await Disc.updateOne({ _id: it.disc }, { $inc: { stock: -it.quantity, sales: it.quantity } });
  }

  const order = await Order.create({
    orderNo: genOrderNo(),
    user: dbUser._id,
    items,
    totalAmount,
    status: 'paid',
    paidAt: new Date(),
  });

  // 清空购物车
  cart.items = [];
  await cart.save();

  success(ctx, { order: order.toObject(), points: dbUser.points }, '下单成功');
};

// 我的订单
exports.myOrders = async (ctx) => {
  const orders = await Order.find({ user: ctx.state.user._id }).sort({ createdAt: -1 });
  success(ctx, orders);
};

// 订单详情（本人或管理员）
exports.detail = async (ctx) => {
  const order = await Order.findById(ctx.params.id).populate('user', 'username nickname');
  if (!order) ctx.throw(404, '订单不存在');
  const isOwner = String(order.user._id) === String(ctx.state.user._id);
  if (!isOwner && ctx.state.user.role !== 'admin') ctx.throw(403, '无权查看该订单');
  success(ctx, order);
};

// 取消订单（退回点卡余额与库存）
exports.cancel = async (ctx) => {
  const order = await Order.findById(ctx.params.id);
  if (!order) ctx.throw(404, '订单不存在');
  const isOwner = String(order.user) === String(ctx.state.user._id);
  if (!isOwner && ctx.state.user.role !== 'admin') ctx.throw(403, '无权操作该订单');
  if (order.status !== 'paid') ctx.throw(400, '该订单不可取消');

  order.status = 'cancelled';
  await order.save();

  const user = await User.findById(order.user);
  user.points += order.totalAmount;
  await user.save();

  for (const it of order.items) {
    await Disc.updateOne({ _id: it.disc }, { $inc: { stock: it.quantity, sales: -it.quantity } });
  }

  success(ctx, { order: order.toObject(), points: user.points }, '订单已取消，点卡余额已退回');
};

// 管理端：订单列表
exports.adminList = async (ctx) => {
  const page = Math.max(1, Number(ctx.query.page) || 1);
  const pageSize = Math.min(60, Math.max(1, Number(ctx.query.pageSize) || 10));
  const query = {};
  if (ctx.query.status) query.status = ctx.query.status;

  const [total, list] = await Promise.all([
    Order.countDocuments(query),
    Order.find(query)
      .populate('user', 'username nickname')
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
  ]);

  success(ctx, { total, page, pageSize, list });
};
