# 互动作文学习工具

一个专为小学生设计的互动式作文学习应用，支持Android和iOS平台，结合视频教学、AI辅导和实时互动功能。

## 📋 项目简介

本项目是一个全栈应用，包含：
- **后端**：Node.js + Express + MongoDB
- **前端**：Flutter (支持Android/iOS)
- **AI服务**：集成OpenAI GPT-4和语音服务

## ✨ 核心功能

### 用户端功能

1. **三级章节导航**
   - 一级：年级选择（一至六年级）
   - 二级：学期选择（上册/下册）
   - 三级：单元选择（期中/期末复习、同步作文1-8单元）

2. **学习界面（横屏16:9）**
   - 学习视频区（左侧，1:1比例）
   - 方法展示区（右上，3:4比例）
   - 动画引导区（右下，3:4比例）

3. **智能互动**
   - 时间戳触发问题回答
   - AI实时反馈
   - 动画自动切换
   - 方法图片展示

4. **AI对话系统**
   - 小雨老师智能问答
   - 支持文字和语音输入
   - AI语音朗读回复
   - 温柔鼓励的对话风格

5. **辅助功能**
   - 一键联系老师
   - 学习进度追踪
   - 兑换码系统

### 管理员后台功能

1. **内容管理**
   - 章节增删改
   - 视频上传管理
   - 问题答案库配置
   - 动画素材管理
   - 学习方法图片管理

2. **时间戳配置**
   - 问题触发时间设置
   - 动画切换时间设置
   - 方法展示时间设置

3. **AI配置**
   - 问题反馈提示词
   - 对话界面提示词
   - 语音音色选择

4. **用户管理**
   - 用户日志查看
   - 使用统计分析
   - 学习数据追踪

5. **兑换码系统**
   - 兑换码生成
   - 使用统计
   - 章节权限管理

## 🚀 快速开始

### 环境要求

- Node.js >= 16.x
- MongoDB >= 5.x
- Flutter >= 3.0.0
- OpenAI API Key

### 后端安装

```bash
cd backend

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入必要的配置

# 启动服务
npm run dev
```

### 前端安装

```bash
cd frontend

# 获取依赖
flutter pub get

# 配置API地址
# 编辑 lib/utils/constants.dart 中的 baseUrl

# 运行应用
flutter run
```

## 📁 项目结构

```
writing-tutor-app/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── controllers/    # 控制器
│   │   ├── middleware/     # 中间件
│   │   ├── models/         # 数据模型
│   │   ├── routes/         # 路由
│   │   ├── utils/          # 工具函数
│   │   └── server.js       # 入口文件
│   ├── uploads/            # 上传文件存储
│   ├── package.json
│   └── .env.example
│
├── frontend/               # Flutter前端
│   ├── lib/
│   │   ├── models/         # 数据模型
│   │   ├── providers/      # 状态管理
│   │   ├── screens/        # 页面
│   │   ├── services/       # 服务层
│   │   ├── utils/          # 工具函数
│   │   └── main.dart       # 入口文件
│   └── pubspec.yaml
│
└── README.md
```

## 🔑 环境变量配置

### 后端 (.env)

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/writing-tutor
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-api-key
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=100000000
FRONTEND_URL=http://localhost:8080
```

### 前端

修改 `frontend/lib/utils/constants.dart`：

```dart
static const String baseUrl = 'http://your-server:3000/api';
```

## 📱 功能详解

### 学习流程

1. **注册/登录**
   - 填写姓名、年级、用户名、密码
   - 第一个注册用户自动成为管理员

2. **选择章节**
   - 依次选择年级、学期、单元
   - 输入兑换码解锁章节

3. **开始学习**
   - 自动横屏播放
   - 点击屏幕暂停/继续
   - 在预设时间点自动触发互动

4. **互动问答**
   - 弹窗提问
   - 输入答案（文字/语音）
   - 获得AI反馈

5. **AI辅导**
   - 点击"我要提问"
   - 与小雨老师对话
   - 获得语音回复

6. **联系老师**
   - 点击"联系老师"
   - 查看联系方式

### 管理员操作

1. **登录管理员账号**
2. **章节管理**
   - 创建新章节
   - 上传学习视频
   - 配置时间戳事件

3. **内容配置**
   - 添加问题和答案提示
   - 上传动画视频
   - 上传方法图片

4. **AI配置**
   - 设置反馈提示词
   - 设置对话提示词
   - 选择语音音色

5. **用户管理**
   - 查看用户日志
   - 分析学习数据

6. **兑换码管理**
   - 生成新兑换码
   - 设置适用章节
   - 查看使用统计

## 🗄️ 数据库模型

### User (用户)
- 基本信息：姓名、年级、用户名、密码
- 统计数据：使用时长、token消耗、对话轮次等

### Chapter (章节)
- 章节信息：年级、学期、单元
- 视频配置：学习视频
- 时间戳事件：问题、动画、方法
- AI配置：提示词、音色

### RedeemCode (兑换码)
- 兑换码信息
- 适用章节
- 使用记录

### UserActivity (用户活动)
- 学习会话记录
- 时长统计
- 互动记录

### ChapterAccess (章节权限)
- 用户章节访问权限

## 🔌 API接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/profile` - 获取用户信息

### 章节接口
- `GET /api/chapters` - 获取章节结构
- `GET /api/chapters/:id` - 获取章节详情
- `POST /api/chapters` - 创建章节（管理员）
- `PUT /api/chapters/:id` - 更新章节（管理员）
- `DELETE /api/chapters/:id` - 删除章节（管理员）

### AI接口
- `POST /api/ai/chat` - AI对话
- `POST /api/ai/feedback` - 获取问题反馈
- `POST /api/ai/transcribe` - 语音转文字

### 兑换码接口
- `POST /api/redeem-codes` - 创建兑换码（管理员）
- `GET /api/redeem-codes` - 获取兑换码列表（管理员）
- `POST /api/redeem-codes/use` - 使用兑换码
- `GET /api/redeem-codes/check/:chapterId` - 检查访问权限

### 活动记录接口
- `POST /api/activity/session/start` - 开始学习会话
- `PUT /api/activity/session/:id/end` - 结束学习会话
- `POST /api/activity/contact-teacher` - 记录联系老师
- `GET /api/activity/logs` - 获取用户日志（管理员）

## 🎨 技术亮点

1. **跨平台支持**：Flutter实现Android和iOS双平台
2. **AI智能辅导**：集成GPT-4提供个性化指导
3. **语音交互**：支持语音输入和语音播放
4. **时间戳事件系统**：精确控制学习节奏
5. **数据统计分析**：全面的学习行为追踪
6. **权限管理**：灵活的兑换码系统

## 🔧 开发说明

### 添加新章节

1. 管理员登录
2. 进入章节管理
3. 填写年级、学期、单元信息
4. 上传学习视频
5. 配置时间戳事件
6. 设置AI提示词

### 配置时间戳事件

```json
{
  "timestamp": 120,  // 秒
  "type": "question", // question/animation/method
  "content": {
    "question": "请描述你看到了什么？",
    "answerHints": ["观察画面", "注意细节"]
  }
}
```

### 自定义AI提示词

反馈提示词示例：
```
你是一位耐心的语文老师，请根据学生的回答给予鼓励性的反馈。
重点关注学生的观察力和表达能力，提供具体的改进建议。
```

对话提示词示例：
```
你是小雨老师，一位温柔有耐心的女老师，负责辅导学生写作。
请用温和、鼓励的语气回答学生的问题。
多使用比喻和生动的例子帮助学生理解。
```

## 📊 用户数据统计

管理员可查看以下数据：
- 累积使用时长
- 消耗token数
- 对话轮次数
- 累积登录天数
- 学习章节数
- 首次/最后使用时间
- 联系老师点击次数
- 各章节学习时长分布

## 🔒 安全性

- JWT身份验证
- 密码bcrypt加密
- API权限控制
- 文件类型验证
- 文件大小限制

## 🚧 注意事项

1. **首次运行**
   - 确保MongoDB已启动
   - 配置正确的OpenAI API Key
   - 创建上传目录

2. **生产部署**
   - 修改JWT_SECRET
   - 配置HTTPS
   - 使用云存储服务
   - 设置反向代理

3. **性能优化**
   - 视频文件使用CDN
   - 启用数据库索引
   - 配置缓存策略

## 📄 许可证

MIT License

## 👥 贡献

欢迎提交Issue和Pull Request！

## 📞 支持

如有问题，请联系开发团队。
