import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:audioplayers/audioplayers.dart';
import '../../providers/chapter_provider.dart';
import '../../providers/learning_provider.dart';
import '../../models/chapter.dart';
import '../../utils/constants.dart';

class QuestionDialog extends StatefulWidget {
  final TimestampEvent event;

  const QuestionDialog({
    super.key,
    required this.event,
  });

  @override
  State<QuestionDialog> createState() => _QuestionDialogState();
}

class _QuestionDialogState extends State<QuestionDialog> {
  final _answerController = TextEditingController();
  bool _isLoading = false;
  String? _feedback;

  @override
  void dispose() {
    _answerController.dispose();
    super.dispose();
  }

  Future<void> _submitAnswer() async {
    if (_answerController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('请输入你的答案'),
          backgroundColor: AppColors.error,
        ),
      );
      return;
    }

    setState(() => _isLoading = true);

    final chapterProvider = Provider.of<ChapterProvider>(context, listen: false);
    final learningProvider = Provider.of<LearningProvider>(context, listen: false);
    final chapter = chapterProvider.currentChapter!;
    final questionContent = widget.event.questionContent!;

    final feedback = await learningProvider.getFeedback(
      chapterId: chapter.id,
      question: questionContent.question,
      answer: _answerController.text.trim(),
    );

    if (!mounted) return;

    setState(() {
      _isLoading = false;
      _feedback = feedback ?? '很好！请继续学习。';
    });
  }

  @override
  Widget build(BuildContext context) {
    final questionContent = widget.event.questionContent!;

    return Dialog(
      child: Container(
        width: 800,
        padding: const EdgeInsets.all(40),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(Icons.question_answer, size: 32, color: AppColors.primary),
                const SizedBox(width: 12),
                const Expanded(
                  child: Text(
                    '问题回答',
                    style: AppTextStyles.heading2,
                  ),
                ),
                if (_feedback != null)
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () => Navigator.pop(context),
                  ),
              ],
            ),
            const SizedBox(height: 24),
            
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppColors.primary.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                questionContent.question,
                style: AppTextStyles.bodyLarge,
              ),
            ),

            if (questionContent.answerHints.isNotEmpty) ...[
              const SizedBox(height: 16),
              const Text('提示：', style: AppTextStyles.bodyMedium),
              ...questionContent.answerHints.map((hint) => Padding(
                    padding: const EdgeInsets.only(left: 16, top: 4),
                    child: Text('• $hint', style: AppTextStyles.bodySmall),
                  )),
            ],

            if (_feedback == null) ...[
              const SizedBox(height: 24),
              TextField(
                controller: _answerController,
                maxLines: 4,
                decoration: const InputDecoration(
                  hintText: '请在这里输入你的答案...',
                  border: OutlineInputBorder(),
                ),
                autofocus: true,
              ),
              const SizedBox(height: 24),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  const SizedBox(
                    width: 200,
                    child: Text(
                      '支持语音输入',
                      style: TextStyle(color: Colors.grey),
                      textAlign: TextAlign.center,
                    ),
                  ),
                  const SizedBox(width: 16),
                  SizedBox(
                    width: 120,
                    height: 48,
                    child: ElevatedButton(
                      onPressed: _isLoading ? null : _submitAnswer,
                      child: _isLoading
                          ? const SizedBox(
                              width: 20,
                              height: 20,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Text('提交答案'),
                    ),
                  ),
                ],
              ),
            ] else ...[
              const SizedBox(height: 24),
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppColors.success.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.success, width: 2),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(Icons.check_circle, color: AppColors.success),
                        SizedBox(width: 8),
                        Text(
                          '老师的反馈：',
                          style: TextStyle(
                            fontWeight: FontWeight.bold,
                            fontSize: 18,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(_feedback!, style: AppTextStyles.bodyLarge),
                  ],
                ),
              ),
              const SizedBox(height: 24),
              SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('继续学习'),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
