const Router = require('@koa/router');
const ctrl = require('../controllers/psstore.controller');
const { auth, adminOnly } = require('../middlewares/auth');

const router = new Router({ prefix: '/api/psstore' });

// 公共接口
router.get('/tabs', ctrl.tabs);
router.get('/list', ctrl.list);

// 管理端：手动刷新抓取
router.post('/sync', auth, adminOnly, ctrl.sync);

module.exports = router;
