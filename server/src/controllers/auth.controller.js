const User = require('../models/User');
const Cart = require('../models/Cart');
const jwtUtil = require('../utils/jwt');
const { success } = require('../utils/response');

// 注册
exports.register = async (ctx) => {
  const { username, password, nickname, email } = ctx.request.body;
  if (!username || !password) ctx.throw(400, '用户名和密码不能为空');
  if (String(username).length < 3) ctx.throw(400, '用户名至少 3 个字符');
  if (String(password).length < 6) ctx.throw(400, '密码至少 6 个字符');

  const exists = await User.findOne({ username });
  if (exists) ctx.throw(400, '用户名已存在');

  const user = await User.create({
    username,
    password,
    nickname: nickname || username,
    email: email || '',
    role: 'user',
    points: 0,
  });
  await Cart.create({ user: user._id, items: [] });

  const token = jwtUtil.sign(user);
  success(ctx, { token, user: user.toSafeJSON() }, '注册成功');
};

// 登录
exports.login = async (ctx) => {
  const { username, password } = ctx.request.body;
  if (!username || !password) ctx.throw(400, '用户名和密码不能为空');

  const user = await User.findOne({ username }).select('+password');
  if (!user) ctx.throw(400, '用户名或密码错误');
  const ok = await user.comparePassword(password);
  if (!ok) ctx.throw(400, '用户名或密码错误');

  const token = jwtUtil.sign(user);
  success(ctx, { token, user: user.toSafeJSON() }, '登录成功');
};

// 当前登录用户
exports.me = async (ctx) => {
  success(ctx, ctx.state.user.toSafeJSON());
};
