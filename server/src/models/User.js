const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, select: false },
    nickname: { type: String, default: '' },
    email: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // 内部点卡余额（点数）
    points: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// 密码加密
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toSafeJSON = function () {
  return {
    id: String(this._id),
    username: this.username,
    nickname: this.nickname,
    email: this.email,
    role: this.role,
    points: this.points,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
