import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDatabase, updateDatabase } from '../utils/database';
import {
  AiAnimationConfig,
  AnimationClip,
  Chapter,
  QuestionEvent,
  ScriptCue,
} from '../models/types';
import { AuthRequest } from '../middleware/auth';

const defaultAnimationConfig = (): AiAnimationConfig => ({
  listening: [],
  learningVideo: [],
  generating: [],
  speaking: [],
  idle: [],
});

const ANIM_KEYS: (keyof AiAnimationConfig)[] = [
  'listening',
  'learningVideo',
  'generating',
  'speaking',
  'idle',
];

const normalizeAiAnimationConfig = (cfg: unknown): AiAnimationConfig => {
  const base = defaultAnimationConfig();
  if (!cfg || typeof cfg !== 'object') return base;
  const o = cfg as Record<string, unknown>;
  for (const key of ANIM_KEYS) {
    const arr = o[key];
    if (!Array.isArray(arr)) continue;
    base[key] = arr
      .map((item) => {
        const raw = item as Partial<AnimationClip>;
        return {
          id: raw.id && String(raw.id).trim() ? String(raw.id) : uuidv4(),
          url: String(raw.url || '').trim(),
          loop: raw.loop !== false,
          start: typeof raw.start === 'number' ? raw.start : undefined,
          end: typeof raw.end === 'number' ? raw.end : undefined,
        };
      })
      .filter((c) => c.url.length > 0);
  }
  return base;
};

const normalizeQuestionEvents = (events: unknown): QuestionEvent[] => {
  if (!Array.isArray(events)) {
    return [];
  }
  return events.map((event, index) => {
    const raw = event as Partial<QuestionEvent>;
    return {
      id: raw.id || uuidv4(),
      timestamp: Number(raw.timestamp || 0),
      question: String(raw.question || `问题 ${index + 1}`),
      feedbackPrompt: raw.feedbackPrompt,
    };
  });
};

const normalizeScriptCues = (cues: unknown): ScriptCue[] => {
  if (!Array.isArray(cues)) {
    return [];
  }
  return cues.map((cue, index) => {
    const raw = cue as Partial<ScriptCue>;
    return {
      id: raw.id || uuidv4(),
      start: Number(raw.start || 0),
      end: Number(raw.end || 0),
      text: String(raw.text || `文案 ${index + 1}`),
    };
  });
};

export const getAllChapters = (req: AuthRequest, res: Response) => {
  try {
    const db = readDatabase();
    res.json(db.chapters);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getChapterById = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const db = readDatabase();
    const chapter = db.chapters.find(c => c.id === id);
    
    if (!chapter) {
      return res.status(404).json({ error: '章节不存在' });
    }
    
    res.json(chapter);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createChapter = (req: AuthRequest, res: Response) => {
  try {
    const {
      grade,
      semester,
      unit,
      learningVideoUrl,
      contactImageUrl,
      chatPrompt,
      feedbackPrompt,
      teacherAvatarUrl,
      ttsVoiceId,
      timestampEvents,
      questionEvents,
      scriptCues,
      aiAnimationConfig,
    } = req.body;
    
    if (!grade || !semester || !unit) {
      return res.status(400).json({ error: '年级、学期和单元是必填的' });
    }
    
    const newChapter = updateDatabase(db => {
      const chapter: Chapter = {
        id: uuidv4(),
        grade,
        semester,
        unit,
        learningVideoUrl,
        contactImageUrl,
        chatPrompt,
        feedbackPrompt,
        teacherAvatarUrl,
        ttsVoiceId,
        timestampEvents: timestampEvents || [],
        questionEvents: normalizeQuestionEvents(questionEvents),
        scriptCues: normalizeScriptCues(scriptCues),
        aiAnimationConfig: normalizeAiAnimationConfig(aiAnimationConfig),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      db.chapters.push(chapter);
      return chapter;
    });
    
    res.status(201).json(newChapter);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateChapter = (req: AuthRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const updates = req.body as Partial<Chapter>;
    
    const updatedChapter = updateDatabase(db => {
      const chapterIndex = db.chapters.findIndex(c => c.id === id);
      
      if (chapterIndex === -1) {
        throw new Error('章节不存在');
      }
      
      db.chapters[chapterIndex] = {
        ...db.chapters[chapterIndex],
        ...updates,
        questionEvents: normalizeQuestionEvents(updates.questionEvents ?? db.chapters[chapterIndex].questionEvents),
        scriptCues: normalizeScriptCues(updates.scriptCues ?? db.chapters[chapterIndex].scriptCues),
        aiAnimationConfig: normalizeAiAnimationConfig(
          updates.aiAnimationConfig ?? db.chapters[chapterIndex].aiAnimationConfig ?? defaultAnimationConfig()
        ),
        id, // 确保ID不被修改
        updatedAt: new Date().toISOString(),
      };
      
      return db.chapters[chapterIndex];
    });
    
    res.json(updatedChapter);
  } catch (error: any) {
    res.status(error.message === '章节不存在' ? 404 : 500).json({ error: error.message });
  }
};

export const deleteChapter = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    updateDatabase(db => {
      const chapterIndex = db.chapters.findIndex(c => c.id === id);
      
      if (chapterIndex === -1) {
        throw new Error('章节不存在');
      }
      
      db.chapters.splice(chapterIndex, 1);
    });
    
    res.json({ message: '章节已删除' });
  } catch (error: any) {
    res.status(error.message === '章节不存在' ? 404 : 500).json({ error: error.message });
  }
};
