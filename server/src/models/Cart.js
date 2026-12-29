const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    disc: { type: mongoose.Schema.Types.ObjectId, ref: 'Disc', required: true },
    quantity: { type: Number, default: 1, min: 1 },
    // 购买方式：new=全新（原价/打折价），secondHand=二手
    purchaseType: { type: String, enum: ['new', 'secondHand'], default: 'new' },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cart', cartSchema);
