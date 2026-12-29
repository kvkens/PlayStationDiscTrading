const Koa = require('koa');
const cors = require('@koa/cors');
const { koaBody } = require('koa-body');
const serve = require('koa-static');
const logger = require('koa-logger');

const config = require('./config');
const errorHandler = require('./middlewares/error');
const router = require('./routes');

const app = new Koa();

app.use(errorHandler());
app.use(cors());
app.use(logger());
app.use(
  koaBody({
    multipart: true,
    json: true,
    formidable: {
      uploadDir: config.uploadDir,
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024,
    },
  })
);

// 静态资源（光盘图片等）
app.use(serve(config.publicDir));

app.use(router.routes()).use(router.allowedMethods());

module.exports = app;
