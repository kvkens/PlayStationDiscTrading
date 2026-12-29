const Router = require('@koa/router');
const ctrl = require('../controllers/pointcard.controller');
const { auth, adminOnly } = require('../middlewares/auth');

const router = new Router({ prefix: '/api/pointcards' });

// 用户充值
router.post('/redeem', auth, ctrl.redeem);

// 管理端
router.get('/', auth, adminOnly, ctrl.adminList);
router.post('/generate', auth, adminOnly, ctrl.generate);

module.exports = router;
