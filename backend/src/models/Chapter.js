const mongoose = require('mongoose');

const timestampEventSchema = new mongoose.Schema({
  timestamp: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['question', 'animation', 'method'],
    required: true
  },
  content: {
    type: mongoose.Schema.Types.Mixed
  }
});

const chapterSchema = new mongoose.Schema({
  grade: {
    type: String,
    required: true,
    enum: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级']
  },
  semester: {
    type: String,
    required: true,
    enum: ['上册', '下册']
  },
  unit: {
    type: String,
    required: true
  },
  // 学习区视频
  learningVideo: {
    url: String,
    filename: String,
    duration: Number
  },
  // 时间戳事件配置
  timestampEvents: [timestampEventSchema],
  // 问题回答反馈提示词
  feedbackPrompt: {
    type: String,
    default: '你是一位耐心的语文老师，请根据学生的回答给予鼓励性的反馈。'
  },
  // 对话界面提示词
  dialogPrompt: {
    type: String,
    default: '你是小雨老师，一位温柔有耐心的女老师，负责辅导学生写作。请用温和、鼓励的语气回答学生的问题。'
  },
  // 对话音色配置
  voiceConfig: {
    type: String,
    default: 'nova' // OpenAI TTS voice
  },
  // 联系方式图片
  contactImage: {
    url: String,
    filename: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 问题内容结构
const questionContentSchema = {
  question: String,
  answerHints: [String]
};

// 动画内容结构
const animationContentSchema = {
  url: String,
  filename: String,
  loop: { type: Boolean, default: true }
};

// 方法图片结构
const methodContentSchema = {
  url: String,
  filename: String
};

chapterSchema.index({ grade: 1, semester: 1, unit: 1 }, { unique: true });

module.exports = mongoose.model('Chapter', chapterSchema);
