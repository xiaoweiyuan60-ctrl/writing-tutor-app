const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// AI对话
const chatWithAI = async (messages, systemPrompt) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    return {
      message: response.choices[0].message.content,
      tokensUsed: response.usage.total_tokens
    };
  } catch (error) {
    console.error('OpenAI API错误:', error);
    throw new Error('AI服务暂时不可用');
  }
};

// 文字转语音
const textToSpeech = async (text, voice = 'nova') => {
  try {
    const mp3 = await openai.audio.speech.create({
      model: 'tts-1',
      voice: voice,
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    return buffer;
  } catch (error) {
    console.error('TTS错误:', error);
    throw new Error('语音合成失败');
  }
};

// 语音转文字
const speechToText = async (audioBuffer) => {
  try {
    const response = await openai.audio.transcriptions.create({
      file: audioBuffer,
      model: 'whisper-1',
      language: 'zh'
    });

    return response.text;
  } catch (error) {
    console.error('STT错误:', error);
    throw new Error('语音识别失败');
  }
};

module.exports = {
  chatWithAI,
  textToSpeech,
  speechToText
};
