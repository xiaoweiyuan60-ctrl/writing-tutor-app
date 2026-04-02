import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDatabase, updateDatabase } from '../utils/database';
import { hashPassword, comparePassword, generateToken } from '../utils/auth';
import { User } from '../models/types';
import { AuthRequest } from '../middleware/auth';

export const register = async (req: Request, res: Response) => {
  try {
    const { username, password, name, grade } = req.body;
    
    if (!username || !password || !name || !grade) {
      return res.status(400).json({ error: '所有字段都是必填的' });
    }
    
    const result = await updateDatabase(db => {
      // 检查用户名是否已存在
      const existingUser = db.users.find(u => u.username === username);
      if (existingUser) {
        throw new Error('用户名已存在');
      }
      
      // 第一个用户自动成为管理员
      const isAdmin = db.users.length === 0;
      
      const newUser: User = {
        id: uuidv4(),
        username,
        password: '', // 稍后设置
        name,
        grade,
        isAdmin,
        createdAt: new Date().toISOString(),
        stats: {
          totalTime: 0,
          tokenUsed: 0,
          dialogRounds: 0,
          loginDays: 0,
          learnedChapters: [],
          contactTeacherCount: 0,
          chapterDurations: {},
        },
      };
      
      db.users.push(newUser);
      return newUser;
    });
    
    // 哈希密码
    const hashedPassword = await hashPassword(password);
    updateDatabase(db => {
      const user = db.users.find(u => u.id === result.id);
      if (user) {
        user.password = hashedPassword;
      }
    });
    
    const token = generateToken(result.id, result.isAdmin);
    
    res.status(201).json({
      message: '注册成功',
      token,
      user: {
        id: result.id,
        username: result.username,
        name: result.name,
        grade: result.grade,
        isAdmin: result.isAdmin,
      },
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码是必填的' });
    }
    
    const db = readDatabase();
    const user = db.users.find(u => u.username === username);
    
    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }
    
    const isValidPassword = await comparePassword(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }
    
    // 更新最后登录时间
    updateDatabase(db => {
      const u = db.users.find(u => u.id === user.id);
      if (u) {
        u.lastLogin = new Date().toISOString();
      }
    });
    
    const token = generateToken(user.id, user.isAdmin);
    
    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        grade: user.grade,
        isAdmin: user.isAdmin,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getProfile = (req: AuthRequest, res: Response) => {
  try {
    const db = readDatabase();
    const user = db.users.find(u => u.id === req.user?.userId);
    
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
