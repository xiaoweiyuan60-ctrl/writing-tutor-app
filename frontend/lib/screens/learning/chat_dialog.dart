import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:audioplayers/audioplayers.dart';
import '../../providers/learning_provider.dart';
import '../../models/chapter.dart';
import '../../utils/constants.dart';

class ChatDialog extends StatefulWidget {
  final Chapter chapter;

  const ChatDialog({
    super.key,
    required this.chapter,
  });

  @override
  State<ChatDialog> createState() => _ChatDialogState();
}

class _ChatDialogState extends State<ChatDialog> {
  final _messageController = TextEditingController();
  final _scrollController = ScrollController();
  final _audioPlayer = AudioPlayer();

  @override
  void dispose() {
    _messageController.dispose();
    _scrollController.dispose();
    _audioPlayer.dispose();
    super.dispose();
  }

  Future<void> _sendMessage() async {
    final message = _messageController.text.trim();
    if (message.isEmpty) return;

    _messageController.clear();

    final learningProvider = Provider.of<LearningProvider>(context, listen: false);
    final audioUrl = await learningProvider.sendChatMessage(
      widget.chapter.id,
      message,
    );

    // 滚动到底部
    if (_scrollController.hasClients) {
      _scrollController.animateTo(
        _scrollController.position.maxScrollExtent + 100,
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeOut,
      );
    }

    // 播放AI语音
    if (audioUrl != null) {
      final fullUrl = '${AppConstants.baseUrl.replaceAll('/api', '')}$audioUrl';
      await _audioPlayer.play(UrlSource(fullUrl));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      child: Container(
        width: 900,
        height: 700,
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            // 标题栏
            Row(
              children: [
                const CircleAvatar(
                  backgroundColor: AppColors.primary,
                  child: Icon(Icons.person, color: Colors.white),
                ),
                const SizedBox(width: 12),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '小雨老师',
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        '温柔有耐心的作文老师',
                        style: TextStyle(
                          fontSize: 14,
                          color: Colors.grey,
                        ),
                      ),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const Divider(),

            // 消息列表
            Expanded(
              child: Consumer<LearningProvider>(
                builder: (context, provider, _) {
                  final messages = provider.chatMessages;

                  if (messages.isEmpty) {
                    return const Center(
                      child: Text(
                        '你好！我是小雨老师，有什么问题可以问我哦～',
                        style: TextStyle(
                          fontSize: 16,
                          color: Colors.grey,
                        ),
                      ),
                    );
                  }

                  return ListView.builder(
                    controller: _scrollController,
                    itemCount: messages.length,
                    itemBuilder: (context, index) {
                      final message = messages[index];
                      final isUser = message['role'] == 'user';

                      return Align(
                        alignment: isUser
                            ? Alignment.centerRight
                            : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.symmetric(vertical: 8),
                          padding: const EdgeInsets.all(16),
                          constraints: const BoxConstraints(maxWidth: 600),
                          decoration: BoxDecoration(
                            color: isUser
                                ? AppColors.primary
                                : Colors.grey[200],
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            message['content']!,
                            style: TextStyle(
                              fontSize: 16,
                              color: isUser ? Colors.white : Colors.black87,
                            ),
                          ),
                        ),
                      );
                    },
                  );
                },
              ),
            ),

            // 加载指示器
            Consumer<LearningProvider>(
              builder: (context, provider, _) {
                if (provider.isChatLoading) {
                  return const Padding(
                    padding: EdgeInsets.all(8.0),
                    child: Row(
                      children: [
                        SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                        SizedBox(width: 12),
                        Text('小雨老师正在思考...'),
                      ],
                    ),
                  );
                }
                return const SizedBox.shrink();
              },
            ),

            const Divider(),

            // 输入框
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _messageController,
                    decoration: const InputDecoration(
                      hintText: '输入你的问题...',
                      border: OutlineInputBorder(),
                      contentPadding: EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 12,
                      ),
                    ),
                    maxLines: 2,
                    onSubmitted: (_) => _sendMessage(),
                  ),
                ),
                const SizedBox(width: 12),
                IconButton(
                  icon: const Icon(Icons.mic),
                  iconSize: 32,
                  color: AppColors.primary,
                  onPressed: () {
                    // TODO: 实现语音输入
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('语音输入功能开发中...')),
                    );
                  },
                  tooltip: '语音输入',
                ),
                const SizedBox(width: 8),
                Consumer<LearningProvider>(
                  builder: (context, provider, _) {
                    return ElevatedButton(
                      onPressed: provider.isChatLoading ? null : _sendMessage,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 16,
                        ),
                      ),
                      child: const Text('发送'),
                    );
                  },
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
