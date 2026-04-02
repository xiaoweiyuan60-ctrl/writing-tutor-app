import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import '../utils/constants.dart';

class ApiService {
  static String? _token;
  
  static void setToken(String token) {
    _token = token;
  }
  
  static void clearToken() {
    _token = null;
  }
  
  static Map<String, String> _getHeaders({bool includeAuth = true}) {
    final headers = {
      'Content-Type': 'application/json',
    };
    
    if (includeAuth && _token != null) {
      headers['Authorization'] = 'Bearer $_token';
    }
    
    return headers;
  }
  
  // 用户认证
  static Future<Map<String, dynamic>> register({
    required String name,
    required String grade,
    required String username,
    required String password,
  }) async {
    final response = await http.post(
      Uri.parse('${AppConstants.baseUrl}/auth/register'),
      headers: _getHeaders(includeAuth: false),
      body: json.encode({
        'name': name,
        'grade': grade,
        'username': username,
        'password': password,
      }),
    );
    
    return _handleResponse(response);
  }
  
  static Future<Map<String, dynamic>> login({
    required String username,
    required String password,
  }) async {
    final response = await http.post(
      Uri.parse('${AppConstants.baseUrl}/auth/login'),
      headers: _getHeaders(includeAuth: false),
      body: json.encode({
        'username': username,
        'password': password,
      }),
    );
    
    return _handleResponse(response);
  }
  
  static Future<Map<String, dynamic>> getProfile() async {
    final response = await http.get(
      Uri.parse('${AppConstants.baseUrl}/auth/profile'),
      headers: _getHeaders(),
    );
    
    return _handleResponse(response);
  }
  
  // 章节管理
  static Future<Map<String, dynamic>> getChapters() async {
    final response = await http.get(
      Uri.parse('${AppConstants.baseUrl}/chapters'),
      headers: _getHeaders(),
    );
    
    return _handleResponse(response);
  }
  
  static Future<Map<String, dynamic>> getChapter(String id) async {
    final response = await http.get(
      Uri.parse('${AppConstants.baseUrl}/chapters/$id'),
      headers: _getHeaders(),
    );
    
    return _handleResponse(response);
  }
  
  // 兑换码
  static Future<Map<String, dynamic>> useRedeemCode({
    required String code,
    required String chapterId,
  }) async {
    final response = await http.post(
      Uri.parse('${AppConstants.baseUrl}/redeem-codes/use'),
      headers: _getHeaders(),
      body: json.encode({
        'code': code,
        'chapterId': chapterId,
      }),
    );
    
    return _handleResponse(response);
  }
  
  static Future<Map<String, dynamic>> checkChapterAccess(String chapterId) async {
    final response = await http.get(
      Uri.parse('${AppConstants.baseUrl}/redeem-codes/check/$chapterId'),
      headers: _getHeaders(),
    );
    
    return _handleResponse(response);
  }
  
  // AI服务
  static Future<Map<String, dynamic>> chat({
    required String chapterId,
    required List<Map<String, String>> messages,
  }) async {
    final response = await http.post(
      Uri.parse('${AppConstants.baseUrl}/ai/chat'),
      headers: _getHeaders(),
      body: json.encode({
        'chapterId': chapterId,
        'messages': messages,
      }),
    );
    
    return _handleResponse(response);
  }
  
  static Future<Map<String, dynamic>> getFeedback({
    required String chapterId,
    required String question,
    required String answer,
  }) async {
    final response = await http.post(
      Uri.parse('${AppConstants.baseUrl}/ai/feedback'),
      headers: _getHeaders(),
      body: json.encode({
        'chapterId': chapterId,
        'question': question,
        'answer': answer,
      }),
    );
    
    return _handleResponse(response);
  }
  
  // 活动记录
  static Future<Map<String, dynamic>> startSession(String chapterId) async {
    final response = await http.post(
      Uri.parse('${AppConstants.baseUrl}/activity/session/start'),
      headers: _getHeaders(),
      body: json.encode({'chapterId': chapterId}),
    );
    
    return _handleResponse(response);
  }
  
  static Future<Map<String, dynamic>> endSession({
    required String sessionId,
    required int duration,
    int tokensUsed = 0,
    int dialogRounds = 0,
    int contactTeacherClicks = 0,
    List<Map<String, dynamic>>? questionsAnswered,
  }) async {
    final response = await http.put(
      Uri.parse('${AppConstants.baseUrl}/activity/session/$sessionId/end'),
      headers: _getHeaders(),
      body: json.encode({
        'duration': duration,
        'tokensUsed': tokensUsed,
        'dialogRounds': dialogRounds,
        'contactTeacherClicks': contactTeacherClicks,
        'questionsAnswered': questionsAnswered,
      }),
    );
    
    return _handleResponse(response);
  }
  
  static Future<Map<String, dynamic>> recordContactTeacher() async {
    final response = await http.post(
      Uri.parse('${AppConstants.baseUrl}/activity/contact-teacher'),
      headers: _getHeaders(),
    );
    
    return _handleResponse(response);
  }
  
  // 响应处理
  static Map<String, dynamic> _handleResponse(http.Response response) {
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return json.decode(response.body);
    } else {
      final error = json.decode(response.body);
      throw Exception(error['message'] ?? '请求失败');
    }
  }
}
