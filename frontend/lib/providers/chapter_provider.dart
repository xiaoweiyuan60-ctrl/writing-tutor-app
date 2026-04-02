import 'package:flutter/material.dart';
import '../models/chapter.dart';
import '../services/api_service.dart';

class ChapterProvider with ChangeNotifier {
  Map<String, dynamic> _chapterStructure = {};
  Chapter? _currentChapter;
  bool _isLoading = false;
  String? _error;
  
  Map<String, dynamic> get chapterStructure => _chapterStructure;
  Chapter? get currentChapter => _currentChapter;
  bool get isLoading => _isLoading;
  String? get error => _error;
  
  // 加载章节结构
  Future<void> loadChapters() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    
    try {
      _chapterStructure = await ApiService.getChapters();
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _error = e.toString().replaceAll('Exception: ', '');
      _isLoading = false;
      notifyListeners();
    }
  }
  
  // 加载单个章节详情
  Future<bool> loadChapter(String chapterId) async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    
    try {
      final chapterData = await ApiService.getChapter(chapterId);
      _currentChapter = Chapter.fromJson(chapterData);
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = e.toString().replaceAll('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }
  
  // 使用兑换码
  Future<bool> useRedeemCode(String code, String chapterId) async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    
    try {
      await ApiService.useRedeemCode(code: code, chapterId: chapterId);
      _isLoading = false;
      notifyListeners();
      return true;
    } catch (e) {
      _error = e.toString().replaceAll('Exception: ', '');
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }
  
  // 检查章节访问权限
  Future<bool> checkAccess(String chapterId) async {
    try {
      final result = await ApiService.checkChapterAccess(chapterId);
      return result['hasAccess'] ?? false;
    } catch (e) {
      return false;
    }
  }
  
  // 清除当前章节
  void clearCurrentChapter() {
    _currentChapter = null;
    notifyListeners();
  }
  
  // 清除错误
  void clearError() {
    _error = null;
    notifyListeners();
  }
}
