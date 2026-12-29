const Router = require('@koa/router');

const authRoutes = require('./auth.routes');
const discRoutes = require('./disc.routes');
const cartRoutes = require('./cart.routes');
const orderRoutes = require('./order.routes');
const pointcardRoutes = require('./pointcard.routes');
const adminRoutes = require('./admin.routes');
const psstoreRoutes = require('./psstore.routes');

const router = new Router();

router.get('/api/health', (ctx) => {
  ctx.body = { code: 0, message: 'ok', data: { status: 'up', time: new Date().toISOString() } };
});

[
  authRoutes,
  discRoutes,
  cartRoutes,
  orderRoutes,
  pointcardRoutes,
  adminRoutes,
  psstoreRoutes,
].forEach((r) => {
  router.use(r.routes(), r.allowedMethods());
});

module.exports = router;
