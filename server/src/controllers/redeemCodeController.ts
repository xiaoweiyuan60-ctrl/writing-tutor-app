import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDatabase, updateDatabase } from '../utils/database';
import { RedeemCode } from '../models/types';
import { AuthRequest } from '../middleware/auth';

export const createRedeemCode = (req: AuthRequest, res: Response) => {
  try {
    const { code, chapterIds, maxUses, expiresAt } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: '兑换码是必填的' });
    }
    
    const newCode = updateDatabase(db => {
      const existing = db.redeemCodes.find(c => c.code === code);
      if (existing) {
        throw new Error('兑换码已存在');
      }
      
      const redeemCode: RedeemCode = {
        id: uuidv4(),
        code: code.toUpperCase(),
        chapterIds: chapterIds || [],
        usedBy: [],
        maxUses,
        expiresAt,
        createdAt: new Date().toISOString(),
      };
      
      db.redeemCodes.push(redeemCode);
      return redeemCode;
    });
    
    res.status(201).json(newCode);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const useRedeemCode = (req: AuthRequest, res: Response) => {
  try {
    const { code, chapterId } = req.body;
    const userId = req.user!.userId;
    
    const result = updateDatabase(db => {
      const redeemCode = db.redeemCodes.find(c => c.code === code.toUpperCase());
      
      if (!redeemCode) {
        throw new Error('兑换码不存在');
      }
      
      if (redeemCode.expiresAt && new Date(redeemCode.expiresAt) < new Date()) {
        throw new Error('兑换码已过期');
      }
      
      if (redeemCode.maxUses && redeemCode.usedBy.length >= redeemCode.maxUses) {
        throw new Error('兑换码已达到最大使用次数');
      }
      
      if (redeemCode.chapterIds.length > 0 && !redeemCode.chapterIds.includes(chapterId)) {
        throw new Error('此兑换码不适用于该章节');
      }
      
      if (!redeemCode.usedBy.includes(userId)) {
        redeemCode.usedBy.push(userId);
      }
      
      return { success: true };
    });
    
    res.json({ message: '兑换成功', ...result });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getAllRedeemCodes = (req: AuthRequest, res: Response) => {
  try {
    const db = readDatabase();
    res.json(db.redeemCodes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteRedeemCode = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    updateDatabase(db => {
      const index = db.redeemCodes.findIndex(c => c.id === id);
      if (index === -1) {
        throw new Error('兑换码不存在');
      }
      db.redeemCodes.splice(index, 1);
    });
    
    res.json({ message: '兑换码已删除' });
  } catch (error: any) {
    res.status(404).json({ error: error.message });
  }
};

export const updateRedeemCode = (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { code, chapterIds, maxUses, expiresAt } = req.body as Partial<RedeemCode>;

    const updated = updateDatabase(db => {
      const target = db.redeemCodes.find(item => item.id === id);
      if (!target) {
        throw new Error('兑换码不存在');
      }

      if (code && code.toUpperCase() !== target.code) {
        const duplicate = db.redeemCodes.find(item => item.code === code.toUpperCase());
        if (duplicate) {
          throw new Error('兑换码已存在');
        }
      }

      target.code = code ? code.toUpperCase() : target.code;
      target.chapterIds = chapterIds ?? target.chapterIds;
      target.maxUses = maxUses;
      target.expiresAt = expiresAt;
      return target;
    });

    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
