const path = require('path');
const config = require('../config');
const { success } = require('../utils/response');

// 上传光盘图片，返回可访问的 URL
exports.upload = async (ctx) => {
  const file = ctx.request.files && ctx.request.files.file;
  if (!file) ctx.throw(400, '未接收到上传文件');

  const f = Array.isArray(file) ? file[0] : file;
  const filename = path.basename(f.filepath);
  success(
    ctx,
    {
      url: `${config.uploadUrlPrefix}/${filename}`,
      name: f.originalFilename || filename,
      size: f.size,
    },
    '上传成功'
  );
};
