const mongoose = require('mongoose');

// PS Store 抓取的商品（按栏目分别存储，order 保留官方排序）
const psProductSchema = new mongoose.Schema(
  {
    tab: { type: String, required: true }, // 栏目：deals / new / preorder / all
    psId: { type: String, required: true }, // PS Store 商品 ID
    name: { type: String, default: '' },
    platforms: { type: [String], default: [] },
    classification: { type: String, default: '' }, // 制品版游戏 / 豪华版 ...
    image: { type: String, default: '' }, // 封面图
    basePrice: { type: String, default: '' }, // 原价（含币种，如 HK$548.00）
    discountedPrice: { type: String, default: '' }, // 折后价
    discountText: { type: String, default: '' }, // 折扣文案
    isFree: { type: Boolean, default: false },
    storeUrl: { type: String, default: '' }, // PS Store 详情页
    order: { type: Number, default: 0 }, // 官方排序位次
    syncedAt: { type: Date, default: Date.now }, // 最近一次同步时间
  },
  { timestamps: true }
);

psProductSchema.index({ tab: 1, psId: 1 }, { unique: true });
psProductSchema.index({ tab: 1, order: 1 });

psProductSchema.methods.toClientJSON = function () {
  const obj = this.toObject({ versionKey: false });
  obj.id = String(this._id);
  return obj;
};

module.exports = mongoose.model('PsProduct', psProductSchema);
