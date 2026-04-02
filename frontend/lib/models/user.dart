class User {
  final String id;
  final String name;
  final String grade;
  final String username;
  final bool isAdmin;
  final UserStats? stats;

  User({
    required this.id,
    required this.name,
    required this.grade,
    required this.username,
    required this.isAdmin,
    this.stats,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      grade: json['grade'] ?? '',
      username: json['username'] ?? '',
      isAdmin: json['isAdmin'] ?? false,
      stats: json['stats'] != null ? UserStats.fromJson(json['stats']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'name': name,
      'grade': grade,
      'username': username,
      'isAdmin': isAdmin,
      'stats': stats?.toJson(),
    };
  }
}

class UserStats {
  final int totalUsageTime;
  final int totalTokens;
  final int dialogRounds;
  final int loginDays;
  final int chaptersLearned;
  final int contactTeacherClicks;

  UserStats({
    required this.totalUsageTime,
    required this.totalTokens,
    required this.dialogRounds,
    required this.loginDays,
    required this.chaptersLearned,
    required this.contactTeacherClicks,
  });

  factory UserStats.fromJson(Map<String, dynamic> json) {
    return UserStats(
      totalUsageTime: json['totalUsageTime'] ?? 0,
      totalTokens: json['totalTokens'] ?? 0,
      dialogRounds: json['dialogRounds'] ?? 0,
      loginDays: json['loginDays'] ?? 0,
      chaptersLearned: json['chaptersLearned'] ?? 0,
      contactTeacherClicks: json['contactTeacherClicks'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'totalUsageTime': totalUsageTime,
      'totalTokens': totalTokens,
      'dialogRounds': dialogRounds,
      'loginDays': loginDays,
      'chaptersLearned': chaptersLearned,
      'contactTeacherClicks': contactTeacherClicks,
    };
  }
}
