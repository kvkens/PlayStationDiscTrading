const mongoose = require('mongoose');
const config = require('../config');

let memoryServer = null;

/**
 * 连接 MongoDB。
 * - 当 USE_MEMORY_DB=true 时使用内存版 MongoDB（便于开箱即用，重启后数据清空并重新灌入种子数据）
 * - 否则连接 MONGODB_URI 指定的真实数据库
 */
async function connect() {
  let uri = config.mongoUri;

  if (config.useMemoryDb) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({ instance: { dbName: 'ps_disc' } });
    uri = memoryServer.getUri('ps_disc');
    console.log('[db] 使用内存版 MongoDB:', uri);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('[db] MongoDB 连接成功:', uri.replace(/\/\/.*@/, '//***@'));
  return uri;
}

async function disconnect() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connect, disconnect };
