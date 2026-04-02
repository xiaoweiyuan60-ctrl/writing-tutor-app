import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDatabase, updateDatabase } from '../utils/database';
import { UserActivity } from '../models/types';
import { AuthRequest } from '../middleware/auth';

export const startSession = (req: AuthRequest, res: Response) => {
  try {
    const { chapterId } = req.body;
    const userId = req.user!.userId;
    
    const newSession = updateDatabase(db => {
      const session: UserActivity = {
        id: uuidv4(),
        userId,
        chapterId,
        sessionStart: new Date().toISOString(),
        duration: 0,
        interactions: [],
      };
      
      db.activities.push(session);
      return session;
    });
    
    res.status(201).json(newSession);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const endSession = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const updated = updateDatabase(db => {
      const session = db.activities.find(a => a.id === id);
      
      if (!session) {
        throw new Error('会话不存在');
      }
      
      session.sessionEnd = new Date().toISOString();
      session.duration = Math.floor(
        (new Date(session.sessionEnd).getTime() - new Date(session.sessionStart).getTime()) / 1000
      );
      
      // 更新用户统计
      const user = db.users.find(u => u.id === session.userId);
      if (user) {
        user.stats.totalTime += session.duration;
        user.lastUsedAt = new Date().toISOString();
        if (!user.firstUsedAt) {
          user.firstUsedAt = session.sessionStart;
        }
        if (!user.stats.learnedChapters.includes(session.chapterId)) {
          user.stats.learnedChapters.push(session.chapterId);
        }
        user.stats.chapterDurations[session.chapterId] =
          (user.stats.chapterDurations[session.chapterId] || 0) + session.duration;
      }
      
      return session;
    });
    
    res.json(updated);
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const recordInteraction = (req: AuthRequest, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { type, data } = req.body;
    
    updateDatabase(db => {
      const session = db.activities.find(a => a.id === sessionId);
      
      if (!session) {
        throw new Error('会话不存在');
      }
      
      session.interactions.push({
        type,
        timestamp: new Date().toISOString(),
        data,
      });
      
      // 更新用户统计
      const user = db.users.find(u => u.id === session.userId);
      if (user) {
        if (type === 'chat') {
          user.stats.dialogRounds++;
          const tokenCost = Number((data as { tokenCost?: number } | undefined)?.tokenCost || 0);
          user.stats.tokenUsed += tokenCost;
        } else if (type === 'contact') {
          user.stats.contactTeacherCount++;
        }
      }
    });
    
    res.json({ message: '交互已记录' });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const getUserLogs = (req: AuthRequest, res: Response) => {
  try {
    const db = readDatabase();
    
    const logs = db.users.map(user => {
      const activities = db.activities.filter(a => a.userId === user.id);
      const chapterDurations = Object.entries(user.stats.chapterDurations || {});
      const longest = [...chapterDurations].sort((a, b) => b[1] - a[1])[0];
      const shortest = [...chapterDurations].sort((a, b) => a[1] - b[1])[0];

      const findChapterName = (chapterId: string | undefined): string => {
        if (!chapterId) {
          return '-';
        }
        const chapter = db.chapters.find(item => item.id === chapterId);
        return chapter ? `${chapter.grade}-${chapter.semester}-${chapter.unit}` : chapterId;
      };
      
      return {
        id: user.id,
        name: user.name,
        grade: user.grade,
        stats: user.stats,
        firstLogin: user.createdAt,
        firstUsedAt: user.firstUsedAt || user.createdAt,
        lastLogin: user.lastLogin,
        lastUsedAt: user.lastUsedAt || user.lastLogin || user.createdAt,
        totalSessions: activities.length,
        longestChapter: {
          name: findChapterName(longest?.[0]),
          duration: longest?.[1] || 0,
        },
        shortestChapter: {
          name: findChapterName(shortest?.[0]),
          duration: shortest?.[1] || 0,
        },
      };
    });
    
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
