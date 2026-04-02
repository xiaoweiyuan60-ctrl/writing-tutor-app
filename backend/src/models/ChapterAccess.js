const mongoose = require('mongoose');

// 用户章节访问权限
const chapterAccessSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  chapterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chapter',
    required: true
  },
  redeemCodeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RedeemCode',
    required: true
  },
  grantedAt: {
    type: Date,
    default: Date.now
  }
});

chapterAccessSchema.index({ userId: 1, chapterId: 1 }, { unique: true });

module.exports = mongoose.model('ChapterAccess', chapterAccessSchema);
