const { chatWithAI, textToSpeech, speechToText } = require('../utils/openaiService');
const Chapter = require('../models/Chapter');
const User = require('../models/User');
const fs = require('fs').promises;
const path = require('path');

// AI对话
const chat = async (req, res) => {
  try {
    const { chapterId, messages } = req.body;
    const userId = req.user._id;

    // 获取章节配置的提示词
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    const systemPrompt = chapter.dialogPrompt || '你是小雨老师，一位温柔有耐心的女老师。';

    // 调用AI
    const result = await chatWithAI(messages, systemPrompt);

    // 更新用户统计
    const user = await User.findById(userId);
    user.stats.totalTokens += result.tokensUsed;
    user.stats.dialogRounds += 1;
    await user.save();

    // 生成语音
    const audioBuffer = await textToSpeech(result.message, chapter.voiceConfig);
    const audioFilename = `speech-${Date.now()}.mp3`;
    const audioPath = path.join(process.env.UPLOAD_PATH, 'audios', audioFilename);
    
    await fs.writeFile(audioPath, audioBuffer);

    res.json({
      message: result.message,
      tokensUsed: result.tokensUsed,
      audioUrl: `/uploads/audios/${audioFilename}`
    });
  } catch (error) {
    console.error('AI对话错误:', error);
    res.status(500).json({ message: 'AI服务错误', error: error.message });
  }
};

// 问题反馈
const getFeedback = async (req, res) => {
  try {
    const { chapterId, question, answer } = req.body;

    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: '章节不存在' });
    }

    const systemPrompt = chapter.feedbackPrompt || '你是一位耐心的语文老师，请根据学生的回答给予鼓励性的反馈。';
    
    const messages = [
      {
        role: 'user',
        content: `问题：${question}\n学生回答：${answer}\n请给予反馈。`
      }
    ];

    const result = await chatWithAI(messages, systemPrompt);

    // 更新用户token统计
    const user = await User.findById(req.user._id);
    user.stats.totalTokens += result.tokensUsed;
    await user.save();

    res.json({
      feedback: result.message,
      tokensUsed: result.tokensUsed
    });
  } catch (error) {
    console.error('反馈生成错误:', error);
    res.status(500).json({ message: 'AI服务错误', error: error.message });
  }
};

// 语音转文字
const transcribe = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '请上传音频文件' });
    }

    const audioPath = req.file.path;
    const audioBuffer = await fs.readFile(audioPath);
    
    const text = await speechToText(audioBuffer);

    // 删除临时文件
    await fs.unlink(audioPath);

    res.json({ text });
  } catch (error) {
    console.error('语音识别错误:', error);
    res.status(500).json({ message: '语音识别失败', error: error.message });
  }
};

module.exports = {
  chat,
  getFeedback,
  transcribe
};
