import axios from 'axios';
import { message } from 'antd';

// 统一 axios 实例：自动携带 token，统一处理错误响应
const http = axios.create({ baseURL: '/api', timeout: 20000 });

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  // 后端统一返回 { code, message, data }，这里直接解包 data
  (res) => res.data.data,
  (err) => {
    const status = err.response?.status;
    const msg = err.response?.data?.message || err.message || '请求失败';
    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!location.pathname.startsWith('/login')) {
        message.error('登录已失效，请重新登录');
        setTimeout(() => {
          window.location.href = '/login';
        }, 700);
      }
    } else {
      message.error(msg);
    }
    return Promise.reject(err);
  }
);

export default http;
