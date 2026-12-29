const Router = require('@koa/router');
const ctrl = require('../controllers/cart.controller');
const { auth } = require('../middlewares/auth');

const router = new Router({ prefix: '/api/cart' });

router.use(auth);
router.get('/', ctrl.get);
router.post('/', ctrl.add);
router.put('/:itemId', ctrl.updateItem);
router.delete('/:itemId', ctrl.removeItem);
router.delete('/', ctrl.clear);

module.exports = router;
