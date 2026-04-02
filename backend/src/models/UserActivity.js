const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema({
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
  sessionStart: {
    type: Date,
    required: true
  },
  sessionEnd: {
    type: Date
  },
  duration: {
    type: Number,
    default: 0 // 秒
  },
  tokensUsed: {
    type: Number,
    default: 0
  },
  dialogRounds: {
    type: Number,
    default: 0
  },
  contactTeacherClicks: {
    type: Number,
    default: 0
  },
  questionsAnswered: [{
    timestamp: Number,
    question: String,
    answer: String,
    feedback: String,
    answeredAt: Date
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userActivitySchema.index({ userId: 1, chapterId: 1 });
userActivitySchema.index({ userId: 1, sessionStart: -1 });

module.exports = mongoose.model('UserActivity', userActivitySchema);
