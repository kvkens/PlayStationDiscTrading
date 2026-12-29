const mongoose = require('mongoose');

// 订单商品明细（下单时做快照，避免商品信息变更影响历史订单）
const orderItemSchema = new mongoose.Schema(
  {
    disc: { type: mongoose.Schema.Types.ObjectId, ref: 'Disc' },
    nameCn: String,
    nameEn: String,
    type: String,
    cover: String,
    purchaseType: { type: String, enum: ['new', 'secondHand'], default: 'new' },
    unitPrice: Number,
    quantity: Number,
    subtotal: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNo: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [orderItemSchema], default: [] },
    totalAmount: { type: Number, default: 0 }, // 使用点卡支付的总点数
    status: { type: String, enum: ['paid', 'cancelled'], default: 'paid' },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
