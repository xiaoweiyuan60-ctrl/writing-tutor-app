import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import chapterRoutes from './routes/chapters';
import redeemCodeRoutes from './routes/redeemCodes';
import activityRoutes from './routes/activities';
import uploadRoutes from './routes/upload';
import assistantRoutes from './routes/assistant';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const allowedOrigins = (
  process.env.FRONTEND_URLS ||
  process.env.FRONTEND_URL ||
  'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5175,http://127.0.0.1:5175'
)
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

const isVercelOrigin = (origin?: string) =>
  !!origin && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);

// 中间件
app.use(cors({
  origin: (origin, callback) => {
    const isLocalDevOrigin = !!origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin || isVercelOrigin(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '服务器运行正常' });
});

// 根路径说明（避免打开 https://xxx.onrender.com 误以为服务异常）
app.get('/', (req, res) => {
  res.json({
    name: '互动作文学习工具 API',
    status: 'ok',
    health: '/health',
    api: '/api',
    hint: '前端请访问 Vercel；本地址仅提供接口。',
  });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/chapters', chapterRoutes);
app.use('/api/redeem-codes', redeemCodeRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/assistant', assistantRoutes);

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: '路由不存在' });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log('====================================');
  console.log('  互动作文学习工具 - 后端服务器');
  console.log('====================================');
  console.log('');
  console.log(`✅ 服务器运行在: http://localhost:${PORT}`);
  console.log(`✅ 健康检查: http://localhost:${PORT}/health`);
  console.log(`✅ API基础路径: http://localhost:${PORT}/api`);
  console.log('');
  console.log('📋 可用的API端点:');
  console.log('  POST   /api/auth/register          - 用户注册');
  console.log('  POST   /api/auth/login             - 用户登录');
  console.log('  GET    /api/auth/profile           - 获取用户信息');
  console.log('  GET    /api/chapters               - 获取所有章节');
  console.log('  POST   /api/chapters               - 创建章节（管理员）');
  console.log('  POST   /api/redeem-codes           - 创建兑换码（管理员）');
  console.log('  POST   /api/redeem-codes/use       - 使用兑换码');
  console.log('  POST   /api/activities/session     - 开始学习会话');
  console.log('  GET    /api/activities/logs        - 获取用户日志（管理员）');
  console.log('  POST   /api/upload/file            - 上传文件（管理员）');
  console.log('');
  console.log('按 Ctrl+C 停止服务器');
  console.log('====================================');
});
