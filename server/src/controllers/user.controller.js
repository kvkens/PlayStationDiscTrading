const User = require('../models/User');
const Order = require('../models/Order');
const Disc = require('../models/Disc');
const { success } = require('../utils/response');

// 管理端：用户列表
exports.list = async (ctx) => {
  const page = Math.max(1, Number(ctx.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(ctx.query.pageSize) || 10));
  const query = {};
  if (ctx.query.keyword) {
    const re = new RegExp(String(ctx.query.keyword).trim(), 'i');
    query.$or = [{ username: re }, { nickname: re }, { email: re }];
  }

  const [total, list] = await Promise.all([
    User.countDocuments(query),
    User.find(query).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize),
  ]);

  success(ctx, { total, page, pageSize, list: list.map((u) => u.toSafeJSON()) });
};

// 管理端：统计概览
exports.stats = async (ctx) => {
  const [userCount, discCount, orderCount, onShelfCount, paidAgg] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Disc.countDocuments(),
    Order.countDocuments(),
    Disc.countDocuments({ status: 'on' }),
    Order.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
  ]);

  success(ctx, {
    userCount,
    discCount,
    orderCount,
    onShelfCount,
    totalSalesPoints: paidAgg[0] ? paidAgg[0].total : 0,
  });
};
