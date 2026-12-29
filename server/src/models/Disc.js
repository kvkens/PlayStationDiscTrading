const mongoose = require('mongoose');
const { buildPriceInfo } = require('../utils/price');

// 价格信息：原价 / 二手价 / 日期打折价
const priceSchema = new mongoose.Schema(
  {
    original: { type: Number, default: 0, min: 0 }, // 原价
    secondHand: { type: Number, default: 0, min: 0 }, // 二手价
    discount: { type: Number, default: 0, min: 0 }, // 打折价
    discountStart: { type: Date, default: null }, // 打折开始日期
    discountEnd: { type: Date, default: null }, // 打折结束日期
  },
  { _id: false }
);

const discSchema = new mongoose.Schema(
  {
    nameCn: { type: String, required: true, trim: true }, // 中文名称
    nameEn: { type: String, default: '', trim: true }, // 英文名称
    type: { type: String, enum: ['PS4', 'PS5'], required: true }, // 光盘类型
    manufacturer: { type: String, default: '' }, // 厂商 / 发行商
    code: { type: String, default: '', trim: true }, // 编号
    category: { type: String, default: '' }, // 类型说明（游戏分类）
    region: { type: String, default: '' }, // 版本区域（港版/日版/欧版等）
    language: { type: String, default: '' }, // 语言
    releaseDate: { type: Date, default: null }, // 发售日期
    description: { type: String, default: '' }, // 详细说明
    cover: { type: String, default: '' }, // 封面图
    images: { type: [String], default: [] }, // 图集
    stock: { type: Number, default: 0, min: 0 }, // 库存
    sales: { type: Number, default: 0, min: 0 }, // 销量
    prices: { type: priceSchema, default: () => ({}) },
    status: { type: String, enum: ['on', 'off'], default: 'on' }, // 上架/下架
  },
  { timestamps: true }
);

discSchema.index({ nameCn: 1 });
discSchema.index({ type: 1, status: 1 });

// 返回给前端的结构与价格明细
discSchema.methods.toClientJSON = function () {
  const obj = this.toObject({ versionKey: false });
  obj.id = String(this._id);
  obj.priceInfo = buildPriceInfo(this.prices);
  return obj;
};

module.exports = mongoose.model('Disc', discSchema);
