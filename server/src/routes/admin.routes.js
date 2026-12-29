const Router = require('@koa/router');
const ctrl = require('../controllers/user.controller');
const uploadCtrl = require('../controllers/upload.controller');
const { auth, adminOnly } = require('../middlewares/auth');

const router = new Router({ prefix: '/api/admin' });

// 文件上传（管理员维护光盘时使用）
router.post('/upload', auth, adminOnly, uploadCtrl.upload);

// 用户管理
router.get('/users', auth, adminOnly, ctrl.list);

// 数据概览
router.get('/stats', auth, adminOnly, ctrl.stats);

module.exports = router;
