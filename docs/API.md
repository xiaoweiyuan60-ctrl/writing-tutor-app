# API 接口文档

## 基础信息

- **Base URL**: `http://localhost:3000/api`
- **认证方式**: Bearer Token (JWT)
- **数据格式**: JSON

## 认证接口

### 用户注册

**请求**
```http
POST /auth/register
Content-Type: application/json

{
  "name": "张三",
  "grade": "三年级",
  "username": "zhangsan",
  "password": "password123"
}
```

**响应**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "张三",
  "grade": "三年级",
  "username": "zhangsan",
  "isAdmin": false,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 用户登录

**请求**
```http
POST /auth/login
Content-Type: application/json

{
  "username": "zhangsan",
  "password": "password123"
}
```

**响应**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "张三",
  "grade": "三年级",
  "username": "zhangsan",
  "isAdmin": false,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 获取用户信息

**请求**
```http
GET /auth/profile
Authorization: Bearer {token}
```

**响应**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "张三",
  "grade": "三年级",
  "username": "zhangsan",
  "isAdmin": false,
  "stats": {
    "totalUsageTime": 3600,
    "totalTokens": 5000,
    "dialogRounds": 25,
    "loginDays": 10,
    "chaptersLearned": 5,
    "contactTeacherClicks": 3
  }
}
```

## 章节管理接口

### 获取章节结构

**请求**
```http
GET /chapters
Authorization: Bearer {token}
```

**响应**
```json
{
  "三年级": {
    "上册": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "unit": "第一单元同步作文",
        "hasVideo": true
      }
    ]
  }
}
```

### 获取章节详情

**请求**
```http
GET /chapters/:id
Authorization: Bearer {token}
```

**响应**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "grade": "三年级",
  "semester": "上册",
  "unit": "第一单元同步作文",
  "learningVideo": {
    "url": "/uploads/videos/video-123.mp4",
    "filename": "video-123.mp4",
    "duration": 600
  },
  "timestampEvents": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "timestamp": 120,
      "type": "question",
      "content": {
        "question": "请描述你看到了什么？",
        "answerHints": ["观察画面", "注意细节"]
      }
    }
  ],
  "feedbackPrompt": "你是一位耐心的语文老师...",
  "dialogPrompt": "你是小雨老师...",
  "voiceConfig": "nova",
  "contactImage": {
    "url": "/uploads/images/contact-123.jpg",
    "filename": "contact-123.jpg"
  }
}
```

### 创建章节（管理员）

**请求**
```http
POST /chapters
Authorization: Bearer {token}
Content-Type: application/json

{
  "grade": "三年级",
  "semester": "上册",
  "unit": "第一单元同步作文"
}
```

**响应**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "grade": "三年级",
  "semester": "上册",
  "unit": "第一单元同步作文",
  "timestampEvents": [],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 上传学习视频（管理员）

**请求**
```http
POST /chapters/:id/video
Authorization: Bearer {token}
Content-Type: multipart/form-data

video: [视频文件]
duration: 600
```

**响应**
```json
{
  "message": "视频上传成功",
  "video": {
    "url": "/uploads/videos/video-123.mp4",
    "filename": "video-123.mp4",
    "duration": 600
  }
}
```

### 添加时间戳事件（管理员）

**请求**
```http
POST /chapters/:id/events
Authorization: Bearer {token}
Content-Type: application/json

{
  "timestamp": 120,
  "type": "question",
  "content": {
    "question": "请描述你看到了什么？",
    "answerHints": ["观察画面", "注意细节"]
  }
}
```

**响应**
```json
[
  {
    "_id": "507f1f77bcf86cd799439013",
    "timestamp": 120,
    "type": "question",
    "content": {...}
  }
]
```

## AI服务接口

### AI对话

**请求**
```http
POST /ai/chat
Authorization: Bearer {token}
Content-Type: application/json

{
  "chapterId": "507f1f77bcf86cd799439012",
  "messages": [
    {
      "role": "user",
      "content": "如何写好开头？"
    }
  ]
}
```

**响应**
```json
{
  "message": "写好开头可以采用...",
  "tokensUsed": 150,
  "audioUrl": "/uploads/audios/speech-123.mp3"
}
```

### 获取问题反馈

**请求**
```http
POST /ai/feedback
Authorization: Bearer {token}
Content-Type: application/json

{
  "chapterId": "507f1f77bcf86cd799439012",
  "question": "请描述你看到了什么？",
  "answer": "我看到了一片美丽的花园"
}
```

**响应**
```json
{
  "feedback": "非常好！你观察得很仔细...",
  "tokensUsed": 100
}
```

### 语音转文字

**请求**
```http
POST /ai/transcribe
Authorization: Bearer {token}
Content-Type: multipart/form-data

audio: [音频文件]
```

**响应**
```json
{
  "text": "这是转换后的文字"
}
```

## 兑换码接口

### 创建兑换码（管理员）

**请求**
```http
POST /redeem-codes
Authorization: Bearer {token}
Content-Type: application/json

{
  "code": "WELCOME2024",
  "chapterIds": ["507f1f77bcf86cd799439012"],
  "isUniversal": false
}
```

**响应**
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "code": "WELCOME2024",
  "chapterIds": ["507f1f77bcf86cd799439012"],
  "isUniversal": false,
  "usedBy": [],
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 使用兑换码

**请求**
```http
POST /redeem-codes/use
Authorization: Bearer {token}
Content-Type: application/json

{
  "code": "WELCOME2024",
  "chapterId": "507f1f77bcf86cd799439012"
}
```

**响应**
```json
{
  "message": "兑换成功",
  "chapter": {...}
}
```

### 检查章节访问权限

**请求**
```http
GET /redeem-codes/check/:chapterId
Authorization: Bearer {token}
```

**响应**
```json
{
  "hasAccess": true
}
```

## 活动记录接口

### 开始学习会话

**请求**
```http
POST /activity/session/start
Authorization: Bearer {token}
Content-Type: application/json

{
  "chapterId": "507f1f77bcf86cd799439012"
}
```

**响应**
```json
{
  "_id": "507f1f77bcf86cd799439015",
  "userId": "507f1f77bcf86cd799439011",
  "chapterId": "507f1f77bcf86cd799439012",
  "sessionStart": "2024-01-01T10:00:00.000Z"
}
```

### 结束学习会话

**请求**
```http
PUT /activity/session/:sessionId/end
Authorization: Bearer {token}
Content-Type: application/json

{
  "duration": 600,
  "tokensUsed": 500,
  "dialogRounds": 5,
  "contactTeacherClicks": 1,
  "questionsAnswered": [
    {
      "timestamp": 120,
      "question": "...",
      "answer": "...",
      "feedback": "...",
      "answeredAt": "2024-01-01T10:02:00.000Z"
    }
  ]
}
```

**响应**
```json
{
  "message": "会话已结束",
  "activity": {...}
}
```

### 获取用户日志（管理员）

**请求**
```http
GET /activity/logs
Authorization: Bearer {token}
```

**响应**
```json
[
  {
    "userId": "507f1f77bcf86cd799439011",
    "name": "张三",
    "grade": "三年级",
    "totalUsageTime": 3600,
    "totalTokens": 5000,
    "dialogRounds": 25,
    "loginDays": 10,
    "chaptersLearned": 5,
    "firstUseTime": "2024-01-01T00:00:00.000Z",
    "lastUseTime": "2024-01-10T00:00:00.000Z",
    "contactTeacherClicks": 3,
    "longestChapter": {
      "name": "三年级 上册 第一单元同步作文",
      "duration": 1200
    },
    "shortestChapter": {
      "name": "三年级 上册 期中复习",
      "duration": 300
    }
  }
]
```

## 错误码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

## 错误响应格式

```json
{
  "message": "错误描述"
}
```
