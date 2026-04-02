// 章节类型
export interface Chapter {
  id: string;
  grade: string; // 年级
  semester: string; // 学期
  unit: string; // 单元
  learningVideoUrl?: string; // 学习视频URL
  contactImageUrl?: string; // 联系老师图片URL
  timestampEvents: TimestampEvent[]; // 时间戳事件
  questionEvents: QuestionEvent[];
  scriptCues: ScriptCue[];
  aiAnimationConfig: AiAnimationConfig;
  chatPrompt?: string; // AI对话提示词
  feedbackPrompt?: string; // 问题反馈提示词
  ttsVoiceId?: string; // MiniMax音色ID
  teacherAvatarUrl?: string; // 老师头像
}

// 时间戳事件
export interface TimestampEvent {
  timestamp: number; // 秒
  type: 'question' | 'animation' | 'method';
  questionContent?: QuestionContent;
  animationContent?: MediaContent;
  methodContent?: MediaContent;
}

export interface QuestionEvent {
  id: string;
  timestamp: number;
  question: string;
  feedbackPrompt?: string;
}

export interface ScriptCue {
  id: string;
  start: number;
  end: number;
  text: string;
}

export interface AnimationClip {
  id: string;
  url: string;
  start?: number;
  end?: number;
  loop?: boolean;
}

export interface AiAnimationConfig {
  listening: AnimationClip[];
  learningVideo: AnimationClip[];
  generating: AnimationClip[];
  speaking: AnimationClip[];
  idle: AnimationClip[];
}

// 问题内容
export interface QuestionContent {
  question: string;
  answerHints?: string[];
}

// 媒体内容
export interface MediaContent {
  url: string;
  title?: string;
}

// 用户类型
export interface User {
  id: string;
  username: string;
  name: string;
  grade: string;
  isAdmin: boolean;
}

// 兑换码
export interface RedeemCode {
  id: string;
  code: string;
  chapterIds: string[];
  usedBy: string[];
  maxUses?: number;
  expiresAt?: string;
}
