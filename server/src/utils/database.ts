import fs from 'fs';
import path from 'path';
import { Database } from '../models/types';

const DB_FILE = path.join(__dirname, '../data/database.json');

// 确保数据目录存在
const ensureDataDir = () => {
  const dataDir = path.dirname(DB_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// 初始化数据库
const initDatabase = (): Database => {
  return {
    users: [],
    chapters: [],
    redeemCodes: [],
    activities: [],
  };
};

// 读取数据库
export const readDatabase = (): Database => {
  ensureDataDir();
  
  if (!fs.existsSync(DB_FILE)) {
    const initialDb = initDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
};

// 写入数据库
export const writeDatabase = (db: Database): void => {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
};

// 事务性更新
export const updateDatabase = <T>(
  updater: (db: Database) => T
): T => {
  const db = readDatabase();
  const result = updater(db);
  writeDatabase(db);
  return result;
};
