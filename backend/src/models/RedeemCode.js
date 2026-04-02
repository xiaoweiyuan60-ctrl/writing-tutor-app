const mongoose = require('mongoose');

const redeemCodeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  chapterIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chapter'
  }],
  // 是否适用于所有章节
  isUniversal: {
    type: Boolean,
    default: false
  },
  usedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    usedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// 获取使用人数的虚拟字段
redeemCodeSchema.virtual('usageCount').get(function() {
  return this.usedBy.length;
});

redeemCodeSchema.set('toJSON', { virtuals: true });
redeemCodeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('RedeemCode', redeemCodeSchema);
