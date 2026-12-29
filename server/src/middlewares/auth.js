const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

/**
 * 解析并校验 JWT，把用户挂到 ctx.state.user
 */
async function auth(ctx, next) {
  const header = ctx.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) ctx.throw(401, '请先登录');
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch (e) {
    ctx.throw(401, '登录状态已失效，请重新登录');
  }
  const user = await User.findById(payload.id);
  if (!user) ctx.throw(401, '用户不存在');
  ctx.state.user = user;
  await next();
}

/**
 * 仅管理员可访问
 */
async function adminOnly(ctx, next) {
  if (!ctx.state.user || ctx.state.user.role !== 'admin') {
    ctx.throw(403, '需要管理员权限');
  }
  await next();
}

module.exports = { auth, adminOnly };
