import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 开发环境将 /api 与 /uploads 代理到 Koa 服务端
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // 监听 0.0.0.0，允许局域网访问
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3001', changeOrigin: true },
      '/uploads': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
});
