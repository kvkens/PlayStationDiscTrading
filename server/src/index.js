const app = require('./app');
const config = require('./config');
const db = require('./db');
const seed = require('./utils/seed');

async function bootstrap() {
  try {
    await db.connect();
    await seed();
    app.listen(config.port, () => {
      console.log(`[server] PS 光盘交易系统服务端已启动: http://localhost:${config.port}`);
      console.log(`[server] 健康检查: http://localhost:${config.port}/api/health`);
    });
  } catch (err) {
    console.error('[server] 启动失败:', err);
    process.exit(1);
  }
}

bootstrap();
