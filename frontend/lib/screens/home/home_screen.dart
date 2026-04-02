import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/auth_provider.dart';
import '../../providers/chapter_provider.dart';
import '../../utils/constants.dart';
import 'chapter_selection_widget.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  @override
  void initState() {
    super.initState();
    _loadChapters();
  }

  Future<void> _loadChapters() async {
    final chapterProvider = Provider.of<ChapterProvider>(context, listen: false);
    await chapterProvider.loadChapters();
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    return Scaffold(
      appBar: AppBar(
        title: const Text('选择章节'),
        actions: [
          if (user != null) ...[
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Center(
                child: Row(
                  children: [
                    if (user.isAdmin)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: AppColors.warning,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: const Text(
                          '管理员',
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    const SizedBox(width: 12),
                    Text(
                      '${user.name} (${user.grade})',
                      style: AppTextStyles.bodyLarge,
                    ),
                  ],
                ),
              ),
            ),
            IconButton(
              icon: const Icon(Icons.logout),
              onPressed: () async {
                await authProvider.logout();
                if (context.mounted) {
                  Navigator.pushReplacementNamed(context, '/login');
                }
              },
              tooltip: '退出登录',
            ),
          ],
        ],
      ),
      body: Consumer<ChapterProvider>(
        builder: (context, chapterProvider, _) {
          if (chapterProvider.isLoading) {
            return const Center(child: CircularProgressIndicator());
          }

          if (chapterProvider.error != null) {
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    '加载失败: ${chapterProvider.error}',
                    style: const TextStyle(color: AppColors.error),
                  ),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: _loadChapters,
                    child: const Text('重试'),
                  ),
                ],
              ),
            );
          }

          return const ChapterSelectionWidget();
        },
      ),
    );
  }
}
