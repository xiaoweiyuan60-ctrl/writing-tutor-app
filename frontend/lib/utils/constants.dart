import 'package:flutter/material.dart';

class AppConstants {
  // API配置
  static const String baseUrl = 'http://localhost:3000/api';
  
  // 年级列表
  static const List<String> grades = [
    '一年级', '二年级', '三年级', '四年级', '五年级', '六年级'
  ];
  
  // 学期列表
  static const List<String> semesters = ['上册', '下册'];
  
  // 单元列表
  static const List<String> units = [
    '期中复习',
    '期末复习',
    '第一单元同步作文',
    '第二单元同步作文',
    '第三单元同步作文',
    '第四单元同步作文',
    '第五单元同步作文',
    '第六单元同步作文',
    '第七单元同步作文',
    '第八单元同步作文',
  ];
}

class AppColors {
  static const Color primary = Color(0xFF4CAF50);
  static const Color secondary = Color(0xFF2196F3);
  static const Color background = Color(0xFFF5F5F5);
  static const Color cardBackground = Color(0xFFFFFFFF);
  static const Color textPrimary = Color(0xFF212121);
  static const Color textSecondary = Color(0xFF757575);
  static const Color error = Color(0xFFF44336);
  static const Color success = Color(0xFF4CAF50);
  static const Color warning = Color(0xFFFF9800);
}

class AppTextStyles {
  static const TextStyle heading1 = TextStyle(
    fontSize: 32,
    fontWeight: FontWeight.bold,
    color: AppColors.textPrimary,
  );
  
  static const TextStyle heading2 = TextStyle(
    fontSize: 24,
    fontWeight: FontWeight.bold,
    color: AppColors.textPrimary,
  );
  
  static const TextStyle heading3 = TextStyle(
    fontSize: 20,
    fontWeight: FontWeight.w600,
    color: AppColors.textPrimary,
  );
  
  static const TextStyle bodyLarge = TextStyle(
    fontSize: 18,
    color: AppColors.textPrimary,
  );
  
  static const TextStyle bodyMedium = TextStyle(
    fontSize: 16,
    color: AppColors.textPrimary,
  );
  
  static const TextStyle bodySmall = TextStyle(
    fontSize: 14,
    color: AppColors.textSecondary,
  );
}
