import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../providers/chapter_provider.dart';
import '../../utils/constants.dart';
import '../learning/redeem_code_dialog.dart';

class ChapterSelectionWidget extends StatefulWidget {
  const ChapterSelectionWidget({super.key});

  @override
  State<ChapterSelectionWidget> createState() => _ChapterSelectionWidgetState();
}

class _ChapterSelectionWidgetState extends State<ChapterSelectionWidget> {
  String? _selectedGrade;
  String? _selectedSemester;

  @override
  Widget build(BuildContext context) {
    final chapterProvider = Provider.of<ChapterProvider>(context);
    final structure = chapterProvider.chapterStructure;

    return Padding(
      padding: const EdgeInsets.all(40.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 年级选择
          const Text('选择年级：', style: AppTextStyles.heading2),
          const SizedBox(height: 20),
          Wrap(
            spacing: 16,
            runSpacing: 16,
            children: AppConstants.grades.map((grade) {
              final isSelected = _selectedGrade == grade;
              final hasChapters = structure.containsKey(grade);
              
              return ChoiceChip(
                label: Text(
                  grade,
                  style: TextStyle(
                    fontSize: 18,
                    color: isSelected ? Colors.white : AppColors.textPrimary,
                  ),
                ),
                selected: isSelected,
                onSelected: hasChapters
                    ? (selected) {
                        setState(() {
                          _selectedGrade = selected ? grade : null;
                          _selectedSemester = null;
                        });
                      }
                    : null,
                selectedColor: AppColors.primary,
                backgroundColor: hasChapters ? null : Colors.grey[300],
              );
            }).toList(),
          ),
          
          if (_selectedGrade != null) ...[
            const SizedBox(height: 40),
            const Text('选择学期：', style: AppTextStyles.heading2),
            const SizedBox(height: 20),
            Wrap(
              spacing: 16,
              runSpacing: 16,
              children: AppConstants.semesters.map((semester) {
                final isSelected = _selectedSemester == semester;
                final hasChapters = structure[_selectedGrade]?.containsKey(semester) ?? false;
                
                return ChoiceChip(
                  label: Text(
                    semester,
                    style: TextStyle(
                      fontSize: 18,
                      color: isSelected ? Colors.white : AppColors.textPrimary,
                    ),
                  ),
                  selected: isSelected,
                  onSelected: hasChapters
                      ? (selected) {
                          setState(() {
                            _selectedSemester = selected ? semester : null;
                          });
                        }
                      : null,
                  selectedColor: AppColors.primary,
                  backgroundColor: hasChapters ? null : Colors.grey[300],
                );
              }).toList(),
            ),
          ],
          
          if (_selectedGrade != null && _selectedSemester != null) ...[
            const SizedBox(height: 40),
            const Text('选择单元：', style: AppTextStyles.heading2),
            const SizedBox(height: 20),
            Expanded(
              child: GridView.builder(
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 5,
                  crossAxisSpacing: 16,
                  mainAxisSpacing: 16,
                  childAspectRatio: 2.5,
                ),
                itemCount: (structure[_selectedGrade]?[_selectedSemester] as List?)?.length ?? 0,
                itemBuilder: (context, index) {
                  final chapter = (structure[_selectedGrade]![_selectedSemester] as List)[index];
                  final chapterId = chapter['_id'];
                  final unit = chapter['unit'];
                  final hasVideo = chapter['hasVideo'] ?? false;
                  
                  return ElevatedButton(
                    onPressed: hasVideo
                        ? () => _selectChapter(chapterId)
                        : null,
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.all(16),
                    ),
                    child: Text(
                      unit,
                      style: const TextStyle(fontSize: 16),
                      textAlign: TextAlign.center,
                    ),
                  );
                },
              ),
            ),
          ],
        ],
      ),
    );
  }

  Future<void> _selectChapter(String chapterId) async {
    final chapterProvider = Provider.of<ChapterProvider>(context, listen: false);
    
    // 检查访问权限
    final hasAccess = await chapterProvider.checkAccess(chapterId);
    
    if (!hasAccess) {
      if (!mounted) return;
      // 显示兑换码对话框
      final result = await showDialog<bool>(
        context: context,
        builder: (context) => RedeemCodeDialog(chapterId: chapterId),
      );
      
      if (result != true) return;
    }
    
    // 加载章节详情
    if (!mounted) return;
    final success = await chapterProvider.loadChapter(chapterId);
    
    if (success && mounted) {
      Navigator.pushNamed(
        context,
        '/learning',
        arguments: chapterId,
      );
    } else if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(chapterProvider.error ?? '加载章节失败'),
          backgroundColor: AppColors.error,
        ),
      );
    }
  }
}
