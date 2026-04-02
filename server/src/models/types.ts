export interface User {
  id: string;
  username: string;
  password: string; // hashed
  name: string;
  grade: string;
  isAdmin: boolean;
  createdAt: string;
  lastLogin?: string;
  firstUsedAt?: string;
  lastUsedAt?: string;
  stats: {
    totalTime: number; // 秒
    tokenUsed: number;
    dialogRounds: number;
    loginDays: number;
    learnedChapters: string[];
    contactTeacherCount: number;
    chapterDurations: Record<string, number>; // chapterId -> seconds
  };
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

export interface Chapter {
  id: string;
  grade: string;
  semester: string;
  unit: string;
  learningVideoUrl?: string;
  contactImageUrl?: string;
  chatPrompt?: string;
  feedbackPrompt?: string;
  teacherAvatarUrl?: string;
  ttsVoiceId?: string;
  timestampEvents: TimestampEvent[]; // legacy compatibility
  questionEvents: QuestionEvent[];
  scriptCues: ScriptCue[];
  aiAnimationConfig: AiAnimationConfig;
  createdAt: string;
  updatedAt: string;
}

export interface TimestampEvent {
  timestamp: number;
  type: 'question' | 'animation' | 'method';
  questionContent?: {
    question: string;
    answerHints?: string[];
  };
  animationContent?: {
    url: string;
    title?: string;
  };
  methodContent?: {
    url: string;
    title?: string;
  };
}

export interface RedeemCode {
  id: string;
  code: string;
  chapterIds: string[]; // 空数组表示全部章节
  usedBy: string[]; // 用户ID列表
  maxUses?: number; // undefined表示无限制
  createdAt: string;
  expiresAt?: string;
}

export interface UserActivity {
  id: string;
  userId: string;
  chapterId: string;
  sessionStart: string;
  sessionEnd?: string;
  duration: number; // 秒
  interactions: {
    type: 'question' | 'chat' | 'contact';
    timestamp: string;
    data?: unknown;
  }[];
}

export interface Database {
  users: User[];
  chapters: Chapter[];
  redeemCodes: RedeemCode[];
  activities: UserActivity[];
}
