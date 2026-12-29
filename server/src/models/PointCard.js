const mongoose = require('mongoose');

// 内部点卡：卡号 + 密码 + 面值（点数），充值后累加到用户点卡余额
const pointCardSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    faceValue: { type: Number, required: true, min: 1 }, // 面值（点数）
    status: { type: String, enum: ['unused', 'used'], default: 'unused' },
    usedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PointCard', pointCardSchema);
