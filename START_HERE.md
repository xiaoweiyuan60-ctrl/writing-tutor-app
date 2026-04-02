# 🎯 立即开始使用

## ⚡️ 一键启动（推荐）

在终端中运行以下命令：

```bash
cd /Users/edy/writing-tutor-app
./install-and-start.sh
```

这个脚本会自动完成所有安装和配置！

---

## 🌐 访问应用

### 1️⃣ Web 控制台（浏览器访问）

一旦后端启动成功，在浏览器中打开：

**🔗 http://localhost:3000**

你将看到：
- ✅ 服务状态
- 📋 测试账号信息
- 📡 API 端点列表
- 📚 文档链接
- 🚀 快速开始指南

### 2️⃣ 移动应用（需要单独启动）

**新开一个终端窗口**，运行：

```bash
cd /Users/edy/writing-tutor-app/frontend
flutter run
```

然后选择你的设备：
- **iOS 模拟器**（需要 macOS + Xcode）
- **Android 模拟器**（需要 Android Studio）
- **真实设备**（通过 USB 连接）

---

## 🎮 快速体验

### 方法一：使用演示数据

1. **启动后端**（如未启动）：
```bash
cd /Users/edy/writing-tutor-app
./install-and-start.sh
```

2. **创建演示数据**（新开终端）：
```bash
cd /Users/edy/writing-tutor-app
./demo-setup.sh
```

3. **启动前端应用**（新开终端）：
```bash
cd /Users/edy/writing-tutor-app/frontend
flutter run
```

4. **登录使用**：
   - 用户名: `student1`
   - 密码: `123456`
   - 兑换码: `WELCOME2024`

### 方法二：手动创建账号

1. 启动前端应用
2. 点击"立即注册"
3. 填写信息（第一个注册用户自动成为管理员）
4. 登录使用

---

## 📱 三个可用链接

### 1. Web 控制台
```
🔗 http://localhost:3000
```
- 查看服务状态
- 测试账号信息
- API 文档
- 快速开始指南

### 2. API 健康检查
```
🔗 http://localhost:3000/health
```
返回：`{"status":"ok","message":"服务器运行正常"}`

### 3. API 基础地址
```
🔗 http://localhost:3000/api
```
所有 API 接口的基础路径

---

## 🎨 使用流程

```
1. 浏览器访问 http://localhost:3000
   ↓
2. 查看测试账号和兑换码
   ↓
3. 启动 Flutter 应用
   ↓
4. 使用测试账号登录
   ↓
5. 输入兑换码解锁章节
   ↓
6. 开始学习！
```

---

## 🎓 测试账号（运行 demo-setup.sh 后可用）

| 类型 | 用户名 | 密码 | 年级 |
|------|--------|------|------|
| 👨‍💼 管理员 | `admin` | `admin123` | 三年级 |
| 👨‍🎓 学生 1 | `student1` | `123456` | 三年级 |
| 👨‍🎓 学生 2 | `student2` | `123456` | 四年级 |

**🎫 兑换码**: `WELCOME2024` 或 `TEST123`

---

## 📊 当前状态检查

### 检查后端是否运行
```bash
curl http://localhost:3000/health
```

### 检查 MongoDB 是否运行
```bash
brew services list | grep mongodb
```

### 检查 Flutter 环境
```bash
flutter doctor
```

---

## 🔧 如果遇到问题

### 问题 1: 端口 3000 被占用
```bash
# 查找占用进程
lsof -i :3000

# 杀死进程
kill -9 <PID>
```

### 问题 2: MongoDB 未启动
```bash
# 启动 MongoDB
brew services start mongodb-community

# 或手动启动
mongod --config /usr/local/etc/mongod.conf
```

### 问题 3: Node.js 未安装
```bash
# 安装 Node.js
brew install node
```

### 问题 4: Flutter 未安装
```bash
# 安装 Flutter
brew install --cask flutter

# 检查环境
flutter doctor
```

---

## 📚 更多文档

在项目目录中查看：

- **[QUICK_START.md](QUICK_START.md)** - 详细启动指南
- **[README.md](README.md)** - 完整项目说明
- **[docs/API.md](docs/API.md)** - API 接口文档
- **[docs/USER_GUIDE.md](docs/USER_GUIDE.md)** - 用户使用手册
- **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** - 生产环境部署

---

## 💡 重要提示

1. **AI 功能**: 如需使用 AI 对话，请在 `backend/.env` 中配置 `OPENAI_API_KEY`
2. **视频功能**: 需要管理员上传视频后才能学习
3. **移动应用**: 必须在模拟器或真机上运行，不支持 Web
4. **第一个用户**: 第一个注册的用户自动成为管理员

---

## 🎉 开始使用

### 最简单的方式：

**1. 一键启动**
```bash
./install-and-start.sh
```

**2. 打开浏览器**
```
http://localhost:3000
```

**3. 启动移动应用**（新终端）
```bash
cd frontend && flutter run
```

**4. 创建演示数据**（新终端，可选）
```bash
./demo-setup.sh
```

---

## 🆘 需要帮助？

- 查看 Web 控制台: http://localhost:3000
- 阅读文档: [QUICK_START.md](QUICK_START.md)
- 检查日志: `backend/logs/`

**祝你使用愉快！** 🚀
