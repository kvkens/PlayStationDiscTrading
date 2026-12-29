const Disc = require('../models/Disc');
const { success } = require('../utils/response');

const EDITABLE_FIELDS = [
  'nameCn',
  'nameEn',
  'type',
  'manufacturer',
  'code',
  'category',
  'region',
  'language',
  'releaseDate',
  'description',
  'cover',
  'images',
  'stock',
  'status',
];

// 规范化价格字段（空字符串转 null / 数字）
function normalizePrices(prices) {
  if (!prices) return undefined;
  const out = {
    original: Number(prices.original || 0),
    secondHand: Number(prices.secondHand || 0),
    discount: Number(prices.discount || 0),
    discountStart: prices.discountStart ? new Date(prices.discountStart) : null,
    discountEnd: prices.discountEnd ? new Date(prices.discountEnd) : null,
  };
  return out;
}

function pickFields(body) {
  const data = {};
  EDITABLE_FIELDS.forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  if (body.releaseDate === '') data.releaseDate = null;
  return data;
}

// 列表（用户端默认只返回上架商品；管理端可传 status=all）
exports.list = async (ctx) => {
  const { type, keyword, category, status, sort } = ctx.query;
  const page = Math.max(1, Number(ctx.query.page) || 1);
  const pageSize = Math.min(60, Math.max(1, Number(ctx.query.pageSize) || 12));

  const query = {};
  if (type) query.type = type;
  if (category) query.category = category;
  if (status && status !== 'all') query.status = status;
  else if (!status) query.status = 'on';

  if (keyword) {
    const re = new RegExp(String(keyword).trim(), 'i');
    query.$or = [
      { nameCn: re },
      { nameEn: re },
      { code: re },
      { manufacturer: re },
    ];
  }

  let sortOpt = { createdAt: -1 };
  if (sort === 'sales') sortOpt = { sales: -1 };
  if (sort === 'priceAsc') sortOpt = { 'prices.original': 1 };
  if (sort === 'priceDesc') sortOpt = { 'prices.original': -1 };

  const [total, docs] = await Promise.all([
    Disc.countDocuments(query),
    Disc.find(query).sort(sortOpt).skip((page - 1) * pageSize).limit(pageSize),
  ]);

  success(ctx, { total, page, pageSize, list: docs.map((d) => d.toClientJSON()) });
};

// 详情
exports.detail = async (ctx) => {
  const disc = await Disc.findById(ctx.params.id);
  if (!disc) ctx.throw(404, '光盘不存在');
  success(ctx, disc.toClientJSON());
};

// 分类列表（用于筛选）
exports.categories = async (ctx) => {
  const categories = await Disc.distinct('category', { status: 'on' });
  success(ctx, categories.filter(Boolean));
};

// 新增（管理员）
exports.create = async (ctx) => {
  const data = pickFields(ctx.request.body);
  if (!data.nameCn) ctx.throw(400, '请填写光盘中文名称');
  if (!data.type) ctx.throw(400, '请选择光盘类型（PS4/PS5）');
  const prices = normalizePrices(ctx.request.body.prices);
  const disc = await Disc.create({ ...data, prices });
  success(ctx, disc.toClientJSON(), '新增成功');
};

// 更新（管理员）
exports.update = async (ctx) => {
  const data = pickFields(ctx.request.body);
  const prices = normalizePrices(ctx.request.body.prices);
  if (prices) data.prices = prices;
  const disc = await Disc.findByIdAndUpdate(ctx.params.id, data, { new: true });
  if (!disc) ctx.throw(404, '光盘不存在');
  success(ctx, disc.toClientJSON(), '更新成功');
};

// 删除（管理员）
exports.remove = async (ctx) => {
  const disc = await Disc.findByIdAndDelete(ctx.params.id);
  if (!disc) ctx.throw(404, '光盘不存在');
  success(ctx, null, '删除成功');
};
