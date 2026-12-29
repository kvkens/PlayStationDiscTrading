/**
 * 全局异常处理中间件
 */
module.exports = function errorHandler() {
  return async (ctx, next) => {
    try {
      await next();
      if (ctx.status === 404 && ctx.body == null) {
        ctx.status = 404;
        ctx.body = { code: 404, message: '接口不存在' };
      }
    } catch (err) {
      const status = err.status || err.statusCode || 500;
      ctx.status = status;
      const isServerError = status >= 500;
      if (isServerError) {
        console.error('[error]', err);
      }
      ctx.body = {
        code: status,
        message: isServerError ? '服务器内部错误' : err.message,
      };
    }
  };
};
