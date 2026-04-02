# 🚀 互动作文学习工具 - 完整部署指南

## 📦 项目位置

```
/Users/edy/writing-tutor-app/
├── web-frontend/         # Web前端（React + Vite）
├── server/              # 后端API（Express + TypeScript）
├── frontend/            # Flutter移动端
└── backend/             # 旧版后端
```

---

## 🎯 推荐部署方式

### 方案一：Vercel部署（最简单）⭐⭐⭐

**适用于：** Web前端

#### 步骤

1. **安装Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **进入项目目录**
   ```bash
   cd /Users/edy/writing-tutor-app/web-frontend
   ```

3. **登录Vercel**
   ```bash
   vercel login
   ```

4. **部署**
   ```bash
   vercel
   ```

5. **按提示操作**
   - 选择项目
   - 确认设置
   - 等待部署

6. **获取链接**
   - Vercel会提供一个https://链接
   - 可以直接访问

---

### 方案二：Netlify部署

**步骤：**

1. 访问：https://www.netlify.com

2. 点击"Add new site" → "Import an existing project"

3. 连接Git仓库或拖拽文件夹

4. 配置：
   - Build command: `npm run build`
   - Publish directory: `dist`

5. 点击"Deploy"

6. 获取部署链接

---

### 方案三：本地运行

#### Web前端

```bash
cd /Users/edy/writing-tutor-app/web-frontend

# 安装依赖（如果还没安装）
npm install

# 启动开发服务器
npm run dev

# 访问
http://localhost:5173
```

#### 后端服务器

```bash
cd /Users/edy/writing-tutor-app/server

# 安装依赖
npm install

# 启动服务器
npm run dev

# 运行在
http://localhost:3000
```

---

## 📱 打包成移动应用（使用Capacitor）

### 安装Capacitor

```bash
cd /Users/edy/writing-tutor-app/web-frontend

npm install @capacitor/core @capacitor/cli
npx cap init

# 添加平台
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
```

### 构建并同步

```bash
npm run build
npx cap sync
```

### 打开原生IDE

```bash
# iOS
npx cap open ios  # 会打开Xcode

# Android  
npx cap open android  # 会打开Android Studio
```

### 在IDE中打包

- **Xcode**：Product → Archive → Distribute App
- **Android Studio**：Build → Generate Signed Bundle/APK

---

## 🌐 生产环境部署

### 构建生产版本

```bash
cd /Users/edy/writing-tutor-app/web-frontend
npm run build
```

生成的文件在 `dist/` 目录

### 部署到静态托管

**可选平台：**
- Vercel（推荐）
- Netlify
- GitHub Pages
- Cloudflare Pages
- 阿里云OSS
- 腾讯云COS

---

## 🔧 环境变量配置

### 前端环境变量

创建 `.env` 文件：

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

生产环境：
```env
VITE_API_BASE_URL=https://your-api-domain.com/api
```

### 后端环境变量

```env
PORT=3000
JWT_SECRET=your-secret-key
FRONTEND_URL=https://your-frontend-domain.com
```

---

## 📊 部署架构

### 推荐架构

```
前端（Vercel/Netlify）
   ↓
后端API（Heroku/Railway/自己的服务器）
   ↓
数据库（Supabase/MongoDB Atlas）
```

---

## 🎯 快速部署脚本

### 创建一键部署脚本

```bash
#!/bin/bash

echo "开始部署..."

# 前端
cd /Users/edy/writing-tutor-app/web-frontend
npm run build
vercel --prod

echo "前端部署完成！"
```

---

## 💡 常见问题

### Q: 需要服务器吗？

**A:** 
- 前端：不需要，可部署到静态托管
- 后端：可选，如果只用演示数据不需要

### Q: 如何部署到手机？

**A:**
- 使用Capacitor打包成APP
- 或直接访问网页版（手机浏览器）

### Q: 部署要多久？

**A:**
- Vercel/Netlify：2-5分钟
- 打包移动应用：首次30分钟，之后5分钟

---

## 🎊 推荐部署方式

**最简单快速：**

1. 安装Vercel CLI
2. `cd web-frontend`
3. `vercel`
4. 3分钟后获得https://链接

**最完整：**

1. 前端 → Vercel
2. 后端 → Railway/Heroku
3. 移动应用 → Capacitor打包

---

需要我帮您执行部署吗？告诉我选择哪个方案！
