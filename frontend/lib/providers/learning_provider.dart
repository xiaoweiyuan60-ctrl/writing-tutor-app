import 'package:flutter/material.dart';
import '../services/api_service.dart';

class LearningProvider with ChangeNotifier {
  String? _sessionId;
  DateTime? _sessionStart;
  int _totalDuration = 0;
  int _tokensUsed = 0;
  int _dialogRounds = 0;
  int _contactTeacherClicks = 0;
  List<Map<String, dynamic>> _questionsAnswered = [];
  
  // AI对话历史
  List<Map<String, String>> _chatMessages = [];
  bool _isChatLoading = false;
  String? _chatError;
  
  String? get sessionId => _sessionId;
  int get totalDuration => _totalDuration;
  int get tokensUsed => _tokensUsed;
  int get dialogRounds => _dialogRounds;
  List<Map<String, String>> get chatMessages => _chatMessages;
  bool get isChatLoading => _isChatLoading;
  String? get chatError => _chatError;
  
  // 开始学习会话
  Future<void> startSession(String chapterId) async {
    try {
      final response = await ApiService.startSession(chapterId);
      _sessionId = response['_id'];
      _sessionStart = DateTime.now();
      _totalDuration = 0;
      _tokensUsed = 0;
      _dialogRounds = 0;
      _contactTeacherClicks = 0;
      _questionsAnswered = [];
      _chatMessages = [];
      notifyListeners();
    } catch (e) {
      debugPrint('开始会话失败: $e');
    }
  }
  
  // 结束学习会话
  Future<void> endSession() async {
    if (_sessionId == null) return;
    
    try {
      final duration = DateTime.now().difference(_sessionStart!).inSeconds;
      await ApiService.endSession(
        sessionId: _sessionId!,
        duration: duration,
        tokensUsed: _tokensUsed,
        dialogRounds: _dialogRounds,
        contactTeacherClicks: _contactTeacherClicks,
        questionsAnswered: _questionsAnswered,
      );
      
      _sessionId = null;
      _sessionStart = null;
      notifyListeners();
    } catch (e) {
      debugPrint('结束会话失败: $e');
    }
  }
  
  // 发送AI对话
  Future<String?> sendChatMessage(String chapterId, String message) async {
    _isChatLoading = true;
    _chatError = null;
    notifyListeners();
    
    // 添加用户消息
    _chatMessages.add({'role': 'user', 'content': message});
    
    try {
      final response = await ApiService.chat(
        chapterId: chapterId,
        messages: _chatMessages,
      );
      
      final aiMessage = response['message'] as String;
      final tokens = response['tokensUsed'] as int;
      
      // 添加AI回复
      _chatMessages.add({'role': 'assistant', 'content': aiMessage});
      
      _tokensUsed += tokens;
      _dialogRounds += 1;
      
      _isChatLoading = false;
      notifyListeners();
      
      return response['audioUrl'];
    } catch (e) {
      _chatError = e.toString().replaceAll('Exception: ', '');
      _isChatLoading = false;
      notifyListeners();
      return null;
    }
  }
  
  // 获取问题反馈
  Future<String?> getFeedback({
    required String chapterId,
    required String question,
    required String answer,
  }) async {
    try {
      final response = await ApiService.getFeedback(
        chapterId: chapterId,
        question: question,
        answer: answer,
      );
      
      final feedback = response['feedback'] as String;
      final tokens = response['tokensUsed'] as int;
      
      _tokensUsed += tokens;
      
      // 记录问题回答
      _questionsAnswered.add({
        'question': question,
        'answer': answer,
        'feedback': feedback,
        'answeredAt': DateTime.now().toIso8601String(),
      });
      
      notifyListeners();
      return feedback;
    } catch (e) {
      debugPrint('获取反馈失败: $e');
      return null;
    }
  }
  
  // 记录联系老师点击
  Future<void> recordContactTeacher() async {
    try {
      await ApiService.recordContactTeacher();
      _contactTeacherClicks += 1;
      notifyListeners();
    } catch (e) {
      debugPrint('记录联系老师失败: $e');
    }
  }
  
  // 清空对话历史
  void clearChat() {
    _chatMessages = [];
    _chatError = null;
    notifyListeners();
  }
}
