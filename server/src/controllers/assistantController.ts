import { Response } from 'express';
import axios from 'axios';
import { AuthRequest } from '../middleware/auth';
import { readDatabase } from '../utils/database';

interface ChatRequestBody {
  chapterId: string;
  userText: string;
  mode?: 'proactive' | 'question';
  videoTime?: number;
}

const splitBy50 = (text: string): string[] => {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return [];
  }

  const chunks: string[] = [];
  for (let i = 0; i < normalized.length; i += 50) {
    chunks.push(normalized.slice(i, i + 50));
  }
  return chunks;
};

const getCurrentCueText = (
  cues: { start: number; end: number; text: string }[],
  videoTime: number
): string => {
  const cue = cues.find((item) => videoTime >= item.start && videoTime <= item.end);
  return cue?.text || '';
};

const callDeepSeek = async (prompt: string): Promise<string> => {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return '我收到了你的问题。先从题目中心、关键细节和情感表达三步来组织作文，我们一起把答案再完善一下。';
  }

  const response = await axios.post(
    'https://api.deepseek.com/chat/completions',
    {
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.6,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    }
  );

  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('DeepSeek返回为空');
  }
  return String(content);
};

const callDoubaoAsr = async (audioBase64: string): Promise<string> => {
  const apiKey = process.env.DOUBAO_API_KEY;
  const endpoint = process.env.DOUBAO_ASR_URL;
  if (!apiKey || !endpoint) {
    return '';
  }

  const payload = {
    audio: {
      format: 'webm',
      content: audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64,
    },
    config: {
      language: 'zh',
      sample_rate: 16000,
    },
  };

  const response = await axios.post(endpoint, payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 30000,
  });

  return (
    response.data?.text ||
    response.data?.result?.text ||
    response.data?.data?.text ||
    ''
  );
};

const callMiniMaxTts = async (text: string, voiceId?: string): Promise<string> => {
  const apiKey = process.env.MINIMAX_API_KEY;
  const groupId = process.env.MINIMAX_GROUP_ID;
  const endpoint = process.env.MINIMAX_TTS_ENDPOINT || 'https://api.minimaxi.com/v1/t2a_v2';
  if (!apiKey || !groupId) {
    return '';
  }

  const payload = {
    model: 'speech-02-hd',
    text,
    voice_setting: {
      voice_id: voiceId || process.env.MINIMAX_DEFAULT_VOICE_ID || '',
      speed: 1,
      vol: 1,
      pitch: 0,
    },
    audio_setting: {
      sample_rate: 32000,
      bitrate: 128000,
      format: 'mp3',
      channel: 1,
    },
  };

  const response = await axios.post(`${endpoint}?GroupId=${groupId}`, payload, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 30000,
  });

  return (
    response.data?.audio_file ||
    response.data?.data?.audio_file ||
    response.data?.audio ||
    ''
  );
};

export const chatWithTeacher = async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body as ChatRequestBody;
    const { chapterId, userText, mode = 'proactive', videoTime = 0 } = body;
    if (!chapterId || !userText) {
      return res.status(400).json({ error: 'chapterId 和 userText 为必填' });
    }

    const db = readDatabase();
    const chapter = db.chapters.find((item) => item.id === chapterId);
    if (!chapter) {
      return res.status(404).json({ error: '章节不存在' });
    }

    const cueText = getCurrentCueText(chapter.scriptCues || [], videoTime);
    const prompt = [
      chapter.chatPrompt || '你是一位小学作文老师。',
      `模式: ${mode}`,
      `当前视频时间: ${Math.floor(videoTime)}秒`,
      cueText ? `当前讲解内容: ${cueText}` : '',
      `学生提问: ${userText}`,
      '请给出鼓励式、具体可执行的中文回答，每段不超过50字。',
    ]
      .filter(Boolean)
      .join('\n');

    const answer = await callDeepSeek(prompt);
    const chunks = splitBy50(answer);

    return res.json({
      answer,
      chunks,
      tokenCost: Math.max(10, answer.length / 2),
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'AI回复失败' });
  }
};

export const recognizeSpeech = async (req: AuthRequest, res: Response) => {
  try {
    const { audioBase64 } = req.body as { audioBase64?: string };
    if (!audioBase64) {
      return res.status(400).json({ error: '缺少audioBase64' });
    }

    const text = await callDoubaoAsr(audioBase64);
    if (text) {
      return res.json({ text });
    }

    return res.json({
      text: '语音已接收。请在服务端补充豆包ASR正式参数后返回真实转写文本。',
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || '语音识别失败' });
  }
};

export const synthesizeSpeech = async (req: AuthRequest, res: Response) => {
  try {
    const { text, voiceId } = req.body as { text?: string; voiceId?: string };
    if (!text) {
      return res.status(400).json({ error: 'text为必填' });
    }

    const gateway = process.env.MINIMAX_TTS_GATEWAY;
    if (gateway) {
      const result = await axios.post(gateway, { text, voiceId }, { timeout: 15000 });
      return res.json(result.data);
    }

    const audioUrl = await callMiniMaxTts(text, voiceId);
    if (audioUrl) {
      return res.json({
        text,
        audioUrl,
        provider: 'minimax',
      });
    }

    return res.json({
      text,
      audioUrl: '',
      provider: 'fallback',
      message: '未配置MiniMax网关，已返回文本供前端WebSpeech兜底朗读。',
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || '语音合成失败' });
  }
};
