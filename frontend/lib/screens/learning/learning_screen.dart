import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:video_player/video_player.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../providers/chapter_provider.dart';
import '../../providers/learning_provider.dart';
import '../../models/chapter.dart';
import '../../utils/constants.dart';
import 'question_dialog.dart';
import 'chat_dialog.dart';
import 'contact_dialog.dart';

class LearningScreen extends StatefulWidget {
  const LearningScreen({super.key});

  @override
  State<LearningScreen> createState() => _LearningScreenState();
}

class _LearningScreenState extends State<LearningScreen> {
  VideoPlayerController? _videoController;
  VideoPlayerController? _animationController;
  bool _isVideoInitialized = false;
  TimestampEvent? _currentAnimation;
  TimestampEvent? _currentMethod;
  int _lastCheckedTimestamp = 0;

  @override
  void initState() {
    super.initState();
    _initializeVideo();
  }

  Future<void> _initializeVideo() async {
    final chapterProvider = Provider.of<ChapterProvider>(context, listen: false);
    final learningProvider = Provider.of<LearningProvider>(context, listen: false);
    final chapter = chapterProvider.currentChapter;

    if (chapter == null || chapter.learningVideo == null) return;

    // 开始学习会话
    await learningProvider.startSession(chapter.id);

    // 初始化主视频
    final videoUrl = '${AppConstants.baseUrl.replaceAll('/api', '')}${chapter.learningVideo!.url}';
    _videoController = VideoPlayerController.networkUrl(Uri.parse(videoUrl));

    await _videoController!.initialize();
    setState(() => _isVideoInitialized = true);

    // 添加监听器检查时间戳事件
    _videoController!.addListener(_checkTimestampEvents);

    // 自动播放
    _videoController!.play();
  }

  void _checkTimestampEvents() {
    if (_videoController == null || !_videoController!.value.isInitialized) return;

    final currentPosition = _videoController!.value.position.inSeconds;
    if (currentPosition == _lastCheckedTimestamp) return;

    _lastCheckedTimestamp = currentPosition;

    final chapter = Provider.of<ChapterProvider>(context, listen: false).currentChapter;
    if (chapter == null) return;

    // 检查是否有需要触发的事件
    for (final event in chapter.timestampEvents) {
      if (event.timestamp == currentPosition) {
        _handleTimestampEvent(event);
        break;
      }
    }
  }

  Future<void> _handleTimestampEvent(TimestampEvent event) async {
    switch (event.type) {
      case 'question':
        // 暂停视频
        _videoController?.pause();
        
        // 显示问题对话框
        await showDialog(
          context: context,
          barrierDismissible: false,
          builder: (context) => QuestionDialog(event: event),
        );
        
        // 继续播放
        _videoController?.play();
        break;

      case 'animation':
        // 切换动画
        setState(() {
          _currentAnimation = event;
          _loadAnimation(event.animationContent!.url);
        });
        break;

      case 'method':
        // 切换方法图片
        setState(() {
          _currentMethod = event;
        });
        break;
    }
  }

  Future<void> _loadAnimation(String url) async {
    final fullUrl = '${AppConstants.baseUrl.replaceAll('/api', '')}$url';
    
    // 如果已有动画播放器，先释放
    _animationController?.dispose();
    
    _animationController = VideoPlayerController.networkUrl(Uri.parse(fullUrl));
    await _animationController!.initialize();
    _animationController!.setLooping(true);
    _animationController!.play();
    
    setState(() {});
  }

  @override
  void dispose() {
    _videoController?.removeListener(_checkTimestampEvents);
    _videoController?.dispose();
    _animationController?.dispose();
    
    // 结束学习会话
    final learningProvider = Provider.of<LearningProvider>(context, listen: false);
    learningProvider.endSession();
    
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final chapter = Provider.of<ChapterProvider>(context).currentChapter;

    if (chapter == null) {
      return const Scaffold(
        body: Center(child: Text('章节数据加载失败')),
      );
    }

    return WillPopScope(
      onWillPop: () async {
        final result = await showDialog<bool>(
          context: context,
          builder: (context) => AlertDialog(
            title: const Text('确认退出'),
            content: const Text('确定要退出学习吗？'),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context, false),
                child: const Text('取消'),
              ),
              ElevatedButton(
                onPressed: () => Navigator.pop(context, true),
                child: const Text('确定'),
              ),
            ],
          ),
        );
        return result ?? false;
      },
      child: Scaffold(
        backgroundColor: Colors.black,
        body: !_isVideoInitialized
            ? const Center(child: CircularProgressIndicator())
            : Stack(
                children: [
                  Row(
                    children: [
                      // 左侧：学习视频区域 (1:1)
                      Expanded(
                        flex: 1,
                        child: Padding(
                          padding: const EdgeInsets.all(8.0),
                          child: GestureDetector(
                            onTap: () {
                              if (_videoController!.value.isPlaying) {
                                _videoController!.pause();
                              } else {
                                _videoController!.play();
                              }
                              setState(() {});
                            },
                            child: AspectRatio(
                              aspectRatio: 1.0,
                              child: VideoPlayer(_videoController!),
                            ),
                          ),
                        ),
                      ),

                      // 右侧：方法区和动画区 (垂直排列)
                      Expanded(
                        flex: 1,
                        child: Padding(
                          padding: const EdgeInsets.all(8.0),
                          child: Column(
                            children: [
                              // 上方：方法区 (3:4)
                              Expanded(
                                flex: 3,
                                child: Container(
                                  margin: const EdgeInsets.only(bottom: 8),
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: _currentMethod != null
                                      ? ClipRRect(
                                          borderRadius: BorderRadius.circular(8),
                                          child: CachedNetworkImage(
                                            imageUrl: '${AppConstants.baseUrl.replaceAll('/api', '')}${_currentMethod!.methodContent!.url}',
                                            fit: BoxFit.contain,
                                            placeholder: (context, url) =>
                                                const Center(child: CircularProgressIndicator()),
                                            errorWidget: (context, url, error) =>
                                                const Icon(Icons.error),
                                          ),
                                        )
                                      : const Center(
                                          child: Text(
                                            '方法区',
                                            style: TextStyle(
                                              fontSize: 24,
                                              color: Colors.grey,
                                            ),
                                          ),
                                        ),
                                ),
                              ),

                              // 下方：动画区 (3:4)
                              Expanded(
                                flex: 3,
                                child: Container(
                                  margin: const EdgeInsets.only(top: 8),
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: _animationController != null &&
                                          _animationController!.value.isInitialized
                                      ? ClipRRect(
                                          borderRadius: BorderRadius.circular(8),
                                          child: VideoPlayer(_animationController!),
                                        )
                                      : const Center(
                                          child: Text(
                                            '动画区',
                                            style: TextStyle(
                                              fontSize: 24,
                                              color: Colors.grey,
                                            ),
                                          ),
                                        ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),

                  // 左下角：联系老师按钮
                  Positioned(
                    left: 20,
                    bottom: 20,
                    child: ElevatedButton.icon(
                      onPressed: () => _showContactDialog(chapter),
                      icon: const Icon(Icons.phone),
                      label: const Text('联系老师'),
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 16,
                        ),
                      ),
                    ),
                  ),

                  // 右下角：我要提问按钮
                  Positioned(
                    right: 20,
                    bottom: 20,
                    child: ElevatedButton.icon(
                      onPressed: () => _showChatDialog(chapter),
                      icon: const Icon(Icons.chat),
                      label: const Text('我要提问'),
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 16,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
      ),
    );
  }

  Future<void> _showChatDialog(Chapter chapter) async {
    _videoController?.pause();
    
    await showDialog(
      context: context,
      builder: (context) => ChatDialog(chapter: chapter),
    );
    
    _videoController?.play();
  }

  Future<void> _showContactDialog(Chapter chapter) async {
    _videoController?.pause();
    
    final learningProvider = Provider.of<LearningProvider>(context, listen: false);
    await learningProvider.recordContactTeacher();
    
    if (chapter.contactImage != null) {
      await showDialog(
        context: context,
        builder: (context) => ContactDialog(
          imageUrl: '${AppConstants.baseUrl.replaceAll('/api', '')}${chapter.contactImage!.url}',
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('暂未配置联系方式')),
      );
    }
    
    _videoController?.play();
  }
}
