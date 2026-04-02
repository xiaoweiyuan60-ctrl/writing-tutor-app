import { Chapter } from '../types';

// 模拟章节数据
export const mockChapters: Chapter[] = [
  {
    id: 'chapter-1',
    grade: '三年级',
    semester: '上册',
    unit: '第一单元同步作文',
    learningVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', // 示例视频
    contactImageUrl: 'https://via.placeholder.com/400x400/4F46E5/FFFFFF?text=联系老师',
    chatPrompt: '你是小雨老师，一位温柔有耐心的女老师。',
    feedbackPrompt: '请根据学生的回答给予鼓励性的反馈。',
    ttsVoiceId: 'demo_voice',
    teacherAvatarUrl: '',
    questionEvents: [
      {
        id: 'q-1',
        timestamp: 5,
        question: '你在视频中看到了什么？请描述一下。',
      },
      {
        id: 'q-2',
        timestamp: 20,
        question: '请用一句话总结刚才学到的内容。',
      },
    ],
    scriptCues: [
      {
        id: 's-1',
        start: 0,
        end: 30,
        text: '示例文案片段',
      },
    ],
    aiAnimationConfig: {
      listening: [],
      learningVideo: [],
      generating: [],
      speaking: [],
      idle: [],
    },
    timestampEvents: [
      {
        timestamp: 5,
        type: 'question',
        questionContent: {
          question: '你在视频中看到了什么？请描述一下。',
          answerHints: ['观察画面细节', '用完整的句子表达'],
        },
      },
      {
        timestamp: 10,
        type: 'animation',
        animationContent: {
          url: 'https://www.w3schools.com/html/movie.mp4',
          title: '写作技巧演示',
        },
      },
      {
        timestamp: 15,
        type: 'method',
        methodContent: {
          url: 'https://via.placeholder.com/600x800/22C55E/FFFFFF?text=写作方法一',
          title: '观察法',
        },
      },
      {
        timestamp: 20,
        type: 'question',
        questionContent: {
          question: '请用一句话总结刚才学到的内容。',
          answerHints: ['概括要点', '语言简洁'],
        },
      },
    ],
  },
  {
    id: 'chapter-2',
    grade: '三年级',
    semester: '上册',
    unit: '第二单元同步作文',
    learningVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    contactImageUrl: 'https://via.placeholder.com/400x400/4F46E5/FFFFFF?text=联系老师',
    chatPrompt: '你是小雨老师，一位温柔有耐心的女老师。',
    feedbackPrompt: '请根据学生的回答给予鼓励性的反馈。',
    questionEvents: [],
    scriptCues: [],
    aiAnimationConfig: { listening: [], learningVideo: [], generating: [], speaking: [], idle: [] },
    timestampEvents: [],
  },
  {
    id: 'chapter-3',
    grade: '三年级',
    semester: '上册',
    unit: '期中复习',
    learningVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    contactImageUrl: 'https://via.placeholder.com/400x400/4F46E5/FFFFFF?text=联系老师',
    chatPrompt: '你是小雨老师，一位温柔有耐心的女老师。',
    feedbackPrompt: '请根据学生的回答给予鼓励性的反馈。',
    questionEvents: [],
    scriptCues: [],
    aiAnimationConfig: { listening: [], learningVideo: [], generating: [], speaking: [], idle: [] },
    timestampEvents: [],
  },
];
