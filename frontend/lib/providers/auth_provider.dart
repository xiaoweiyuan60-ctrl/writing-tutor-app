import 'package:flutter/material.dart';
import '../models/user.dart';
import '../services/api_service.dart';
import '../services/storage_service.dart';

class AuthProvider with ChangeNotifier {
  User? _user;
  bool _isAuthenticated = false;
  bool _isLoading = false;
  String? _error;
  
  User? get user => _user;
  bool get isAuthenticated => _isAuthenticated;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isAdmin => _user?.isAdmin ?? false;
  
  // 初始化，检查是否已登录
  Future<void> init() async {
    _isLoading = true;
    notifyListeners();
    
    try {
      final token = await StorageService.getToken();
      if (token != null) {
        ApiService.setToken(token);
        final userData = await ApiService.getProfile();
        _user = User.fromJson(userData);
        _isAuthenticated = true;
      }
    } catch (e) {
      _error = e.toString();
      await logout();
    }
    
    _isLoading = false;
    notifyListeners();
  }
  
  // 注册
  Future<bool> register({
    required String name,
    required String grade,
    required String username,
    required String password,
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    
    try {
      final response = await ApiService.register(
        name: name,
        grade: grade,
        username: username,
        password: password,
      );
      
      _user = User.fromJson(response);
      final token = response['token'];
      
      await StorageService.saveToken(token);
      await StorageService.saveUser(response);
      ApiService.setToken(token);
      
      _isAuthenticated = true;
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
  
  // 登录
  Future<bool> login({
    required String username,
    required String password,
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    
    try {
      final response = await ApiService.login(
        username: username,
        password: password,
      );
      
      _user = User.fromJson(response);
      final token = response['token'];
      
      await StorageService.saveToken(token);
      await StorageService.saveUser(response);
      ApiService.setToken(token);
      
      _isAuthenticated = true;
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
  
  // 登出
  Future<void> logout() async {
    _user = null;
    _isAuthenticated = false;
    await StorageService.clearAll();
    ApiService.clearToken();
    notifyListeners();
  }
  
  // 清除错误
  void clearError() {
    _error = null;
    notifyListeners();
  }
}
