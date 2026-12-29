const Router = require('@koa/router');
const ctrl = require('../controllers/disc.controller');
const { auth, adminOnly } = require('../middlewares/auth');

const router = new Router({ prefix: '/api/discs' });

// 公共接口
router.get('/', ctrl.list);
router.get('/meta/categories', ctrl.categories);
router.get('/:id', ctrl.detail);

// 管理端维护接口
router.post('/', auth, adminOnly, ctrl.create);
router.put('/:id', auth, adminOnly, ctrl.update);
router.delete('/:id', auth, adminOnly, ctrl.remove);

module.exports = router;
