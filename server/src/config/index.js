const path = require('path');
const fs = require('fs');
require('dotenv').config();

const publicDir = path.resolve(__dirname, '../../public');
const uploadDir = path.join(publicDir, 'uploads');

// 确保上传目录存在
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

module.exports = {
  port: Number(process.env.PORT || 3001),
  useMemoryDb: String(process.env.USE_MEMORY_DB || 'false').toLowerCase() === 'true',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ps_disc',
  jwtSecret: process.env.JWT_SECRET || 'ps-disc-trading-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  publicDir,
  uploadDir,
  // 上传文件对外访问前缀
  uploadUrlPrefix: '/uploads',
  // PS Store 抓取配置
  psStore: {
    api: 'https://web.np.playstation.com/api/graphql/v1/op',
    // 持久化查询签名（PS Store 仅接受白名单内的 sha256 hash，若官方轮换需从浏览器请求中更新）
    hash:
      process.env.PS_QUERY_HASH ||
      '9845afc0dbaab4965f6563fffc703f588c8e76792000e8610843b8d3ee9c4c09',
    clientName: 'com.playstation.np.web',
    locale: 'zh-hans-hk',
    // 单页条数与抓取页数
    pageSize: 48,
    pages: 10,
  },
};
