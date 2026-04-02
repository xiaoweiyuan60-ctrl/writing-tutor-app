# 🚀 快速启动指南

## 方式一：自动安装和启动（推荐）

### 一键运行
```bash
cd /Users/edy/writing-tutor-app
./install-and-start.sh
```

这个脚本会自动：
1. ✅ 检查并安装 Homebrew
2. ✅ 检查并安装 Node.js
3. ✅ 检查并安装 MongoDB
4. ✅ 检查并安装 Flutter
5. ✅ 安装后端依赖
6. ✅ 安装前端依赖
7. ✅ 启动 MongoDB
8. ✅ 启动后端服务

---

## 方式二：手动安装和启动

### 1. 安装必要软件

#### macOS (使用 Homebrew)
```bash
# 安装 Homebrew (如未安装)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 安装 Node.js
brew install node

# 安装 MongoDB
brew tap mongodb/brew
brew install mongodb-community

# 安装 Flutter
brew install --cask flutter
```

### 2. 安装项目依赖

```bash
cd /Users/edy/writing-tutor-app

# 安装后端依赖
cd backend
npm install
cd ..

# 安装前端依赖
cd frontend
flutter pub get
cd ..
```

### 3. 配置环境变量

编辑 `backend/.env` 文件（已自动创建）：
```bash
nano backend/.env
```

**重要**：如需使用 AI 功能，请配置 `OPENAI_API_KEY`：
```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 4. 启动服务

#### 启动 MongoDB
```bash
# 方式1: 使用 brew services (推荐)
brew services start mongodb-community

# 方式2: 直接启动
mongod --config /usr/local/etc/mongod.conf
```

#### 启动后端服务
```bash
cd /Users/edy/writing-tutor-app/backend
npm run dev
```

后端服务将运行在: **http://localhost:3000**

#### 启动前端应用

**新开一个终端窗口**：
```bash
cd /Users/edy/writing-tutor-app/frontend
flutter run
```

选择目标设备（iOS模拟器、Android模拟器或真机）

---

## 📱 访问应用

### 后端 API
- **基础地址**: http://localhost:3000
- **健康检查**: http://localhost:3000/health
- **API文档**: [docs/API.md](docs/API.md)

### 测试 API
```bash
# 健康检查
curl http://localhost:3000/health

# 应该返回
{"status":"ok","message":"服务器运行正常"}
```

### 前端应用
前端是移动应用，需要在以下环境运行：
- **iOS 模拟器** (需要 macOS + Xcode)
- **Android 模拟器** (需要 Android Studio)
- **真实设备** (通过 USB 连接)

---

## 🎯 首次使用流程

### 1. 注册管理员账号
在移动应用中注册第一个账号，该账号将**自动成为管理员**。

填写信息：
- 姓名: 测试管理员
- 年级: 三年级
- 用户名: admin
- 密码: admin123

### 2. 创建测试章节（使用 API）

```bash
# 登录获取 token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'

# 复制返回的 token，然后创建章节
curl -X POST http://localhost:3000/api/chapters \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "grade": "三年级",
    "semester": "上册",
    "unit": "第一单元同步作文"
  }'
```

### 3. 创建兑换码

```bash
curl -X POST http://localhost:3000/api/redeem-codes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "code": "TEST2024",
    "isUniversal": true
  }'
```

### 4. 学生使用
1. 注册学生账号
2. 选择章节
3. 输入兑换码: `TEST2024`
4. 开始学习（需要先上传视频）

---

## 🔧 常见问题

### Q1: MongoDB 连接失败
```bash
# 检查 MongoDB 是否运行
brew services list | grep mongodb

# 重启 MongoDB
brew services restart mongodb-community
```

### Q2: 后端启动失败
```bash
# 检查端口是否被占用
lsof -i :3000

# 查看日志
cd backend
npm run dev
```

### Q3: Flutter 运行失败
```bash
# 检查 Flutter 环境
flutter doctor

# 获取依赖
cd frontend
flutter pub get

# 清理缓存
flutter clean
flutter pub get
```

### Q4: 视频上传后无法播放
确保：
1. 视频格式支持（mp4、mov、avi）
2. 文件路径正确
3. Nginx 或后端静态文件服务配置正确

---

## 📊 监控和管理

### 查看后端日志
```bash
cd /Users/edy/writing-tutor-app/backend
tail -f logs/combined.log
```

### 查看 MongoDB 数据
```bash
mongosh
use writing-tutor
db.users.find()
db.chapters.find()
```

### 停止服务
```bash
# 停止后端 (Ctrl+C)
# 或查找进程
ps aux | grep node
kill <PID>

# 停止 MongoDB
brew services stop mongodb-community
```

---

## 🎨 开发工具推荐

### 后端开发
- **VS Code** + REST Client 插件
- **Postman** - API 测试
- **MongoDB Compass** - 数据库可视化

### 前端开发
- **Android Studio** - Android 开发
- **Xcode** - iOS 开发
- **VS Code** + Flutter 插件

---

## 📖 进一步学习

- **完整文档**: [README.md](README.md)
- **API 文档**: [docs/API.md](docs/API.md)
- **用户手册**: [docs/USER_GUIDE.md](docs/USER_GUIDE.md)
- **部署指南**: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

## 💡 提示

1. **开发模式**: 后端使用 `npm run dev` 会自动重启
2. **热重载**: Flutter 支持热重载 (按 `r` 重载，按 `R` 重启)
3. **数据库**: 开发环境数据库在 `/usr/local/var/mongodb`
4. **日志**: 后端日志在 `backend/logs/`
5. **上传文件**: 存储在 `backend/uploads/`

---

## 🆘 获取帮助

如遇到问题：
1. 检查相关日志
2. 查看文档
3. 验证环境配置
4. 检查网络连接

**祝你使用愉快！** 🎉
