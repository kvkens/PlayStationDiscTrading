import http from './http';

const api = {
  // 鉴权
  login: (data) => http.post('/auth/login', data),
  register: (data) => http.post('/auth/register', data),
  me: () => http.get('/auth/me'),

  // 光盘
  listDiscs: (params) => http.get('/discs', { params }),
  getDisc: (id) => http.get(`/discs/${id}`),
  getCategories: () => http.get('/discs/meta/categories'),
  createDisc: (data) => http.post('/discs', data),
  updateDisc: (id, data) => http.put(`/discs/${id}`, data),
  deleteDisc: (id) => http.delete(`/discs/${id}`),

  // 购物车
  getCart: () => http.get('/cart'),
  addToCart: (data) => http.post('/cart', data),
  updateCartItem: (itemId, data) => http.put(`/cart/${itemId}`, data),
  removeCartItem: (itemId) => http.delete(`/cart/${itemId}`),
  clearCart: () => http.delete('/cart'),

  // 订单
  createOrder: () => http.post('/orders'),
  myOrders: () => http.get('/orders/mine'),
  adminOrders: (params) => http.get('/orders', { params }),
  cancelOrder: (id) => http.put(`/orders/${id}/cancel`),

  // 点卡
  redeemCard: (data) => http.post('/pointcards/redeem', data),
  listCards: (params) => http.get('/pointcards', { params }),
  generateCards: (data) => http.post('/pointcards/generate', data),

  // PS Store 栏目
  psTabs: () => http.get('/psstore/tabs'),
  // 首次访问时后端会自动补齐数据，耗时略长，单独放宽超时
  psList: (params) => http.get('/psstore/list', { params, timeout: 60000 }),
  psSync: (data) => http.post('/psstore/sync', data, { timeout: 120000 }),

  // 管理端
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return http.post('/admin/upload', fd);
  },
  listUsers: (params) => http.get('/admin/users', { params }),
  stats: () => http.get('/admin/stats'),
};

export default api;
