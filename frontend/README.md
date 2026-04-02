# Flutter 前端应用

## 开发环境设置

### 1. 安装 Flutter

参考官方文档：https://flutter.dev/docs/get-started/install

### 2. 安装依赖

```bash
flutter pub get
```

### 3. 配置API地址

编辑 `lib/utils/constants.dart`：

```dart
class AppConstants {
  static const String baseUrl = 'http://localhost:3000/api';
  // 生产环境改为：'https://your-domain.com/api'
}
```

### 4. 运行应用

```bash
# 运行在模拟器/设备
flutter run

# 指定设备
flutter devices
flutter run -d <device-id>
```

## 构建发布版本

### Android

```bash
# 构建 APK
flutter build apk --release

# 构建 App Bundle (推荐用于 Google Play)
flutter build appbundle --release
```

输出位置：
- APK: `build/app/outputs/flutter-apk/app-release.apk`
- Bundle: `build/app/outputs/bundle/release/app-release.aab`

### iOS

```bash
# 构建 iOS 应用
flutter build ios --release
```

然后使用 Xcode 打开 `ios/Runner.xcworkspace` 进行签名和发布。

## 项目结构

```
lib/
├── main.dart              # 应用入口
├── models/                # 数据模型
│   ├── user.dart
│   └── chapter.dart
├── providers/             # 状态管理 (Provider)
│   ├── auth_provider.dart
│   ├── chapter_provider.dart
│   └── learning_provider.dart
├── screens/               # 页面
│   ├── splash_screen.dart
│   ├── auth/
│   │   ├── login_screen.dart
│   │   └── register_screen.dart
│   ├── home/
│   │   ├── home_screen.dart
│   │   └── chapter_selection_widget.dart
│   └── learning/
│       ├── learning_screen.dart
│       ├── question_dialog.dart
│       ├── chat_dialog.dart
│       ├── contact_dialog.dart
│       └── redeem_code_dialog.dart
├── services/              # 服务层
│   ├── api_service.dart
│   └── storage_service.dart
└── utils/                 # 工具类
    └── constants.dart
```

## 开发说明

### 状态管理

使用 Provider 进行状态管理：

- `AuthProvider`: 用户认证状态
- `ChapterProvider`: 章节数据管理
- `LearningProvider`: 学习会话管理

### 网络请求

所有API调用都在 `services/api_service.dart` 中统一管理。

### 本地存储

使用 `shared_preferences` 存储：
- 用户token
- 用户信息

### 视频播放

使用 `video_player` 和 `chewie` 插件：
- 支持网络视频
- 自定义控制器
- 时间戳事件监听

### 音频播放

使用 `audioplayers` 插件：
- AI语音播放
- 背景音乐播放

## 常见问题

### 1. 网络请求失败

检查 `constants.dart` 中的 `baseUrl` 是否正确。

### 2. 视频无法播放

- 确认视频URL正确
- 检查网络连接
- 验证视频格式支持

### 3. Android权限问题

在 `android/app/src/main/AndroidManifest.xml` 中添加必要权限：

```xml
<uses-permission android:name="android.permission.INTERNET"/>
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
```

### 4. iOS权限问题

在 `ios/Runner/Info.plist` 中添加：

```xml
<key>NSMicrophoneUsageDescription</key>
<string>需要使用麦克风进行语音输入</string>
<key>NSCameraUsageDescription</key>
<string>需要使用相机</string>
```

## 性能优化

1. **图片缓存**：使用 `cached_network_image`
2. **列表优化**：使用 `ListView.builder`
3. **视频预加载**：提前初始化视频控制器

## 调试技巧

```bash
# 查看日志
flutter logs

# 性能分析
flutter run --profile

# 检查依赖
flutter pub outdated
```
