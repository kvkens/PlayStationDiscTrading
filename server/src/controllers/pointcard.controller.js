const PointCard = require('../models/PointCard');
const User = require('../models/User');
const { success } = require('../utils/response');

function randStr(len) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < len; i += 1) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

// 用户充值：兑换点卡
exports.redeem = async (ctx) => {
  const { code, password } = ctx.request.body;
  if (!code || !password) ctx.throw(400, '请填写卡号和密码');

  const card = await PointCard.findOne({ code: String(code).trim().toUpperCase() });
  if (!card) ctx.throw(400, '点卡不存在');
  if (card.status === 'used') ctx.throw(400, '该点卡已被使用');
  if (card.password !== String(password).trim()) ctx.throw(400, '点卡密码错误');

  card.status = 'used';
  card.usedBy = ctx.state.user._id;
  card.usedAt = new Date();
  await card.save();

  const user = await User.findById(ctx.state.user._id);
  user.points += card.faceValue;
  await user.save();

  success(ctx, { points: user.points, faceValue: card.faceValue }, `充值成功，获得 ${card.faceValue} 点`);
};

// 管理端：点卡列表
exports.adminList = async (ctx) => {
  const page = Math.max(1, Number(ctx.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(ctx.query.pageSize) || 10));
  const query = {};
  if (ctx.query.status) query.status = ctx.query.status;

  const [total, list] = await Promise.all([
    PointCard.countDocuments(query),
    PointCard.find(query)
      .populate('usedBy', 'username nickname')
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
  ]);

  success(ctx, { total, page, pageSize, list });
};

// 管理端：批量生成点卡
exports.generate = async (ctx) => {
  const count = Math.min(100, Math.max(1, Number(ctx.request.body.count) || 1));
  const faceValue = Math.max(1, Number(ctx.request.body.faceValue) || 0);
  if (!faceValue) ctx.throw(400, '请填写点卡面值');

  const docs = [];
  for (let i = 0; i < count; i += 1) {
    docs.push({
      code: `PC${randStr(8)}`,
      password: randStr(6),
      faceValue,
      status: 'unused',
    });
  }
  const created = await PointCard.insertMany(docs);
  success(ctx, created, `已生成 ${created.length} 张点卡`);
};
