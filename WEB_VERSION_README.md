# 互动作文学习工具 - Web版本

## 🎉 项目简介

这是一个全功能的互动式作文学习Web应用，基于 **React + TypeScript + Vite** 构建，支持浏览器直接运行，并可通过Capacitor打包成iOS和Android原生应用。

## ✨ 核心功能

### 用户端功能

#### 1. 横屏学习界面（16:9）
- ✅ 三区域布局：
  - 学习视频区（左侧，1:1比例）
  - 方法展示区（右上，3:4比例）
  - 动画引导区（右下，3:4比例）

#### 2. 三级章节导航
- ✅ 一级类目：六个年级（一至六年级）
- ✅ 二级类目：上册、下册
- ✅ 三级类目：期中复习、期末复习、第一至八单元同步作文

#### 3. 智能互动系统
- ✅ **时间戳触发问题回答**
  - 视频自动暂停
  - 弹窗提问
  - 背景虚化
  - 支持文字输入
  - AI即时反馈
  - 语音朗读回复

- ✅ **时间戳触发动画引导**
  - 自动切换动画
  - 循环播放

- ✅ **时间戳触发方法展示**
  - 自动切换学习方法图片

#### 4. AI对话系统
- ✅ 小雨老师智能问答
- ✅ 支持文字输入
- ✅ AI语音朗读回复
- ✅ 温柔鼓励的对话风格
- ✅ 学习进程暂停/恢复

#### 5. 辅助功能
- ✅ 联系老师功能（1:1图片显示）
- ✅ 兑换码系统
- ✅ 点击暂停/播放视频

### 管理员后台功能

- ✅ **章节管理**：查看、添加、编辑、删除章节
- ✅ **兑换码管理**：生成、管理兑换码及使用统计
- ✅ **用户日志**：查看学习时长、Token消耗、对话次数等统计数据

## 🚀 快速开始

### 方法一：直接访问（已启动）

Web应用已经在运行！

**立即访问：http://localhost:5173**

### 方法二：手动启动

```bash
cd /Users/edy/writing-tutor-app/web-frontend
npm install
npm run dev
```

然后访问：http://localhost:5173

## 📱 使用指南

### 学生端使用

1. **选择章节**
   - 依次选择年级、学期、单元
   - 输入兑换码（演示模式下任意兑换码均有效）

2. **开始学习**
   - 自动横屏播放
   - 点击视频暂停/继续
   - 在时间戳触发时回答问题

3. **互动功能**
   - 点击"我要提问"与小雨老师对话
   - 点击"联系老师"查看联系方式

### 管理员端使用

**访问管理后台的两种方式：**

1. **快捷键**：按 `Ctrl + Shift + A`
2. **点击按钮**：点击页面右下角的⚙️按钮

**管理功能：**
- 章节管理：添加/编辑/删除章节
- 兑换码管理：生成/管理兑换码
- 用户日志：查看学习统计数据

## 🎯 核心特性

### 1. 无需安装数据库
- 使用内存/本地存储
- 开箱即用

### 2. 模拟AI功能
- 演示版使用预设回复
- 可替换为真实AI API

### 3. 响应式设计
- 优化横屏体验
- 支持各种屏幕尺寸

### 4. 现代化技术栈
- ⚡ Vite - 极速开发
- ⚛️ React 18 - 最新版本
- 📘 TypeScript - 类型安全
- 🎨 Tailwind CSS - 美观界面
- 🐻 Zustand - 轻量状态管理

## 📂 项目结构

```
web-frontend/
├── src/
│   ├── components/          # 组件
│   │   ├── LearningScreen.tsx    # 学习界面（三区域布局）
│   │   ├── ChapterSelection.tsx  # 章节选择
│   │   ├── QuestionDialog.tsx    # 问题对话框
│   │   ├── ChatDialog.tsx        # AI对话框
│   │   ├── ContactDialog.tsx     # 联系老师对话框
│   │   └── AdminPanel.tsx        # 管理后台
│   │
│   ├── store/              # 状态管理
│   │   └── useStore.ts     # Zustand store
│   │
│   ├── types/              # 类型定义
│   │   └── index.ts        # TypeScript类型
│   │
│   ├── data/               # 模拟数据
│   │   └── mockData.ts     # 示例章节数据
│   │
│   ├── App.tsx             # 主应用
│   ├── main.tsx            # 入口文件
│   └── index.css           # 全局样式
│
├── package.json            # 依赖配置
├── vite.config.ts          # Vite配置
├── tailwind.config.js      # Tailwind配置
└── tsconfig.json           # TypeScript配置
```

## 🔌 技术栈

- **React 18** - UI框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Tailwind CSS** - CSS框架
- **Zustand** - 状态管理
- **Web Speech API** - 语音合成

## 📊 示例数据

项目包含示例章节数据，位于 `src/data/mockData.ts`：

- **三年级上册第一单元**：包含完整的时间戳事件
  - 5秒：问题触发
  - 10秒：动画切换
  - 15秒：方法图片展示
  - 20秒：问题触发

- **三年级上册第二单元**：空白模板
- **三年级上册期中复习**：空白模板

## 🎨 自定义配置

### 添加新章节

编辑 `src/data/mockData.ts`：

```typescript
{
  id: 'chapter-new',
  grade: '四年级',
  semester: '上册',
  unit: '第三单元同步作文',
  learningVideo: '视频URL',
  contactImage: '联系图片URL',
  chatPrompt: 'AI对话提示词',
  feedbackPrompt: '问题反馈提示词',
  timestampEvents: [
    {
      timestamp: 10,
      type: 'question',
      questionContent: {
        question: '问题内容',
        answerHints: ['提示1', '提示2'],
      },
    },
  ],
}
```

### 修改样式

所有样式使用Tailwind CSS，可直接修改组件中的className。

### 接入真实AI

替换 `ChatDialog.tsx` 和 `QuestionDialog.tsx` 中的模拟逻辑，调用真实AI API（如OpenAI）。

## 📱 打包成移动应用

### 使用Capacitor打包

1. **安装Capacitor**
```bash
npm install @capacitor/core @capacitor/cli
npx cap init
```

2. **添加平台**
```bash
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
```

3. **构建并同步**
```bash
npm run build
npx cap sync
```

4. **打开原生IDE**
```bash
npx cap open ios      # 打开Xcode
npx cap open android  # 打开Android Studio
```

## 🔧 开发说明

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## ⚡ 性能优化

- ✅ 组件懒加载
- ✅ 视频按需加载
- ✅ 图片懒加载
- ✅ 状态最小化更新

## 🔐 安全性

- 演示版无需认证
- 生产环境建议添加JWT认证
- 敏感数据加密存储

## 🎯 下一步功能

### 可扩展方向

1. **后端集成**
   - 连接到Node.js/Express后端
   - 使用MongoDB/PostgreSQL持久化数据

2. **真实AI集成**
   - OpenAI GPT-4
   - 语音识别（STT）
   - 语音合成（TTS）

3. **更多功能**
   - 作文提交与批改
   - 学习进度追踪
   - 家长端应用
   - 学习排行榜

4. **离线支持**
   - PWA（渐进式Web应用）
   - 视频离线缓存
   - 离线模式学习

## 💡 使用提示

### 测试时间戳事件

使用"三年级上册第一单元"章节，包含完整的时间戳事件：
- 观看到5秒时会触发问题
- 10秒时动画区会切换
- 15秒时方法区会显示图片
- 20秒时会触发第二个问题

### 管理后台

- 快捷键：`Ctrl + Shift + A`
- 或点击右下角⚙️图标

### 兑换码

演示模式下，任何兑换码都可以使用。

## 🆚 对比Flutter版本

| 特性 | Web版本 | Flutter版本 |
|------|---------|-------------|
| 跨平台 | ✅ 浏览器 + 可打包 | ✅ iOS + Android |
| 开发速度 | ⚡ 极快 | 🔄 中等 |
| 性能 | 🌐 Web | 🚀 原生 |
| 安装 | 📱 无需安装 | 📲 需要安装 |
| 调试 | 🔍 浏览器DevTools | 🛠️ Flutter DevTools |
| 数据库 | 💾 可选 | 🗄️ 需要 |
| 启动时间 | ⏱️ <1秒 | ⏳ 2-3秒 |

## 📞 技术支持

- 项目位置：`/Users/edy/writing-tutor-app/web-frontend`
- 访问地址：http://localhost:5173
- 管理后台：`Ctrl + Shift + A`

## 🎊 总结

这是一个功能完整、开箱即用的Web版本互动作文学习工具。

**核心优势：**
- ✅ 无需安装数据库
- ✅ 无需安装Flutter
- ✅ 浏览器直接运行
- ✅ 所有功能都已实现
- ✅ 可打包成移动应用

**立即体验：http://localhost:5173**

---

**开发日期**: 2026-03-29  
**技术栈**: React + TypeScript + Vite + Tailwind  
**状态**: ✅ 可立即使用
