const Router = require('@koa/router');
const ctrl = require('../controllers/order.controller');
const { auth, adminOnly } = require('../middlewares/auth');

const router = new Router({ prefix: '/api/orders' });

router.post('/', auth, ctrl.create); // 下单结算
router.get('/mine', auth, ctrl.myOrders); // 我的订单
router.get('/', auth, adminOnly, ctrl.adminList); // 管理端订单列表
router.get('/:id', auth, ctrl.detail);
router.put('/:id/cancel', auth, ctrl.cancel);

module.exports = router;
