const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  grade: {
    type: String,
    required: true,
    enum: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级']
  },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  // 用户统计数据
  stats: {
    totalUsageTime: { type: Number, default: 0 }, // 总使用时长（秒）
    totalTokens: { type: Number, default: 0 }, // 总消耗token
    dialogRounds: { type: Number, default: 0 }, // 对话轮次
    loginDays: { type: Number, default: 0 }, // 登录天数
    chaptersLearned: { type: Number, default: 0 }, // 学习章节数
    contactTeacherClicks: { type: Number, default: 0 }, // 点击联系老师次数
    lastLoginDate: { type: Date }, // 最后登录日期
    lastActiveTime: { type: Date }, // 最后活跃时间
    loginDates: [{ type: Date }] // 登录日期数组，用于计算累积登录天数
  }
});

// 密码加密中间件
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 密码验证方法
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// 设置第一个注册用户为管理员
userSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await mongoose.model('User').countDocuments();
    if (count === 0) {
      this.isAdmin = true;
    }
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
