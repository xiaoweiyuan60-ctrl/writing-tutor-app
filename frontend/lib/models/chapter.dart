class Chapter {
  final String id;
  final String grade;
  final String semester;
  final String unit;
  final LearningVideo? learningVideo;
  final List<TimestampEvent> timestampEvents;
  final String feedbackPrompt;
  final String dialogPrompt;
  final String voiceConfig;
  final ContactImage? contactImage;

  Chapter({
    required this.id,
    required this.grade,
    required this.semester,
    required this.unit,
    this.learningVideo,
    this.timestampEvents = const [],
    this.feedbackPrompt = '',
    this.dialogPrompt = '',
    this.voiceConfig = 'nova',
    this.contactImage,
  });

  factory Chapter.fromJson(Map<String, dynamic> json) {
    return Chapter(
      id: json['_id'] ?? '',
      grade: json['grade'] ?? '',
      semester: json['semester'] ?? '',
      unit: json['unit'] ?? '',
      learningVideo: json['learningVideo'] != null
          ? LearningVideo.fromJson(json['learningVideo'])
          : null,
      timestampEvents: (json['timestampEvents'] as List<dynamic>?)
              ?.map((e) => TimestampEvent.fromJson(e))
              .toList() ??
          [],
      feedbackPrompt: json['feedbackPrompt'] ?? '',
      dialogPrompt: json['dialogPrompt'] ?? '',
      voiceConfig: json['voiceConfig'] ?? 'nova',
      contactImage: json['contactImage'] != null
          ? ContactImage.fromJson(json['contactImage'])
          : null,
    );
  }

  String get fullName => '$grade $semester $unit';
}

class LearningVideo {
  final String url;
  final String filename;
  final int duration;

  LearningVideo({
    required this.url,
    required this.filename,
    this.duration = 0,
  });

  factory LearningVideo.fromJson(Map<String, dynamic> json) {
    return LearningVideo(
      url: json['url'] ?? '',
      filename: json['filename'] ?? '',
      duration: json['duration'] ?? 0,
    );
  }
}

class TimestampEvent {
  final String id;
  final int timestamp;
  final String type; // 'question', 'animation', 'method'
  final dynamic content;

  TimestampEvent({
    required this.id,
    required this.timestamp,
    required this.type,
    this.content,
  });

  factory TimestampEvent.fromJson(Map<String, dynamic> json) {
    return TimestampEvent(
      id: json['_id'] ?? '',
      timestamp: json['timestamp'] ?? 0,
      type: json['type'] ?? '',
      content: json['content'],
    );
  }

  QuestionContent? get questionContent {
    if (type == 'question' && content != null) {
      return QuestionContent.fromJson(content);
    }
    return null;
  }

  AnimationContent? get animationContent {
    if (type == 'animation' && content != null) {
      return AnimationContent.fromJson(content);
    }
    return null;
  }

  MethodContent? get methodContent {
    if (type == 'method' && content != null) {
      return MethodContent.fromJson(content);
    }
    return null;
  }
}

class QuestionContent {
  final String question;
  final List<String> answerHints;

  QuestionContent({
    required this.question,
    this.answerHints = const [],
  });

  factory QuestionContent.fromJson(Map<String, dynamic> json) {
    return QuestionContent(
      question: json['question'] ?? '',
      answerHints: (json['answerHints'] as List<dynamic>?)
              ?.map((e) => e.toString())
              .toList() ??
          [],
    );
  }
}

class AnimationContent {
  final String url;
  final String filename;
  final bool loop;

  AnimationContent({
    required this.url,
    required this.filename,
    this.loop = true,
  });

  factory AnimationContent.fromJson(Map<String, dynamic> json) {
    return AnimationContent(
      url: json['url'] ?? '',
      filename: json['filename'] ?? '',
      loop: json['loop'] ?? true,
    );
  }
}

class MethodContent {
  final String url;
  final String filename;

  MethodContent({
    required this.url,
    required this.filename,
  });

  factory MethodContent.fromJson(Map<String, dynamic> json) {
    return MethodContent(
      url: json['url'] ?? '',
      filename: json['filename'] ?? '',
    );
  }
}

class ContactImage {
  final String url;
  final String filename;

  ContactImage({
    required this.url,
    required this.filename,
  });

  factory ContactImage.fromJson(Map<String, dynamic> json) {
    return ContactImage(
      url: json['url'] ?? '',
      filename: json['filename'] ?? '',
    );
  }
}
