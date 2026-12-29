const Router = require('@koa/router');
const ctrl = require('../controllers/auth.controller');
const { auth } = require('../middlewares/auth');

const router = new Router({ prefix: '/api/auth' });

router.post('/register', ctrl.register);
router.post('/login', ctrl.login);
router.get('/me', auth, ctrl.me);

module.exports = router;
