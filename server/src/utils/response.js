/**
 * 统一成功响应
 */
function success(ctx, data = null, message = 'ok') {
  ctx.body = { code: 0, message, data };
}

module.exports = { success };
