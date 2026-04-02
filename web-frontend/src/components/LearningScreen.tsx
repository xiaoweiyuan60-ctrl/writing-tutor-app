import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../store/useStore';
import ChatDialog, { DialogMessage } from './ChatDialog';
import ContactDialog from './ContactDialog';
import { activityAPI, assistantAPI } from '../services/api';

type AiState = 'listening' | 'learningVideo' | 'generating' | 'speaking' | 'idle';

export default function LearningScreen() {
  const { currentChapter, user } = useStore();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [showChatDialog, setShowChatDialog] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);
  const [aiState, setAiState] = useState<AiState>('idle');
  const [dialogMode, setDialogMode] = useState<'proactive' | 'question'>('proactive');
  const [dialogTitle, setDialogTitle] = useState('AI老师对话');
  const [messages, setMessages] = useState<DialogMessage[]>([]);
  const [isAnswerLoading, setIsAnswerLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);

  const learningVideoRef = useRef<HTMLVideoElement>(null);
  const animationVideoRef = useRef<HTMLVideoElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimeoutRef = useRef<number | null>(null);
  const triggeredQuestionsRef = useRef<Set<string>>(new Set());
  const sessionIdRef = useRef('');
  const showChatDialogRef = useRef(false);
  const isPlayingRef = useRef(false);

  showChatDialogRef.current = showChatDialog;
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    if (!currentChapter) return;

    const tryLockLandscape = async () => {
      try {
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (orientation: string) => Promise<void>;
        };
        if (orientation?.lock) {
          await orientation.lock('landscape');
        }
      } catch (error) {
        console.log('当前浏览器不支持自动锁定横屏', error);
      }
    };

    void tryLockLandscape();

    if (learningVideoRef.current) {
      void learningVideoRef.current.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
      setAiState('learningVideo');
    }

    const startSession = async () => {
      try {
        const session = await activityAPI.startSession(currentChapter.id);
        setSessionId(session.id);
        sessionIdRef.current = session.id;
      } catch (error) {
        console.error('start session failed', error);
      }
    };
    void startSession();

    return () => {
      if (sessionIdRef.current) {
        void activityAPI.endSession(sessionIdRef.current);
      }
    };
  }, [currentChapter]);

  useEffect(() => {
    const video = learningVideoRef.current;
    if (!video || !currentChapter) return;

    const onTimeUpdate = () => {
      const sec = Math.floor(video.currentTime);
      setCurrentTimeSec(sec);

      const pendingQuestion = currentChapter.questionEvents?.find(
        (item) => item.timestamp === sec && !triggeredQuestionsRef.current.has(item.id)
      );
      if (pendingQuestion) {
        triggeredQuestionsRef.current.add(pendingQuestion.id);
        video.pause();
        isPlayingRef.current = false;
        setIsPlaying(false);
        setAiState('idle');
        setDialogMode('question');
        setDialogTitle(`问题回答：${pendingQuestion.question}`);
        setShowChatDialog(true);
      }
    };
    video.addEventListener('timeupdate', onTimeUpdate);
    return () => video.removeEventListener('timeupdate', onTimeUpdate);
  }, [currentChapter]);

  /** 按场景取第一条动画配置；事件由系统切换，不按时间轴匹配 */
  const activeAnimation = useMemo(() => {
    if (!currentChapter) return { url: '', loop: true };
    const clips = currentChapter.aiAnimationConfig?.[aiState] || [];
    const clip = clips[0];
    return {
      url: clip?.url?.trim() || '',
      loop: clip?.loop !== false,
    };
  }, [aiState, currentChapter]);

  useEffect(() => {
    const el = animationVideoRef.current;
    if (!el) return;
    if (!activeAnimation.url) {
      el.removeAttribute('src');
      el.load();
      return;
    }
    el.loop = activeAnimation.loop;
    el.src = activeAnimation.url;
    void el.play().catch(() => undefined);
  }, [activeAnimation.url, activeAnimation.loop]);

  const pauseLessonVideo = () => {
    if (learningVideoRef.current && !learningVideoRef.current.paused) {
      learningVideoRef.current.pause();
    }
    isPlayingRef.current = false;
    setIsPlaying(false);
  };

  const applyStateAfterSpeech = () => {
    if (showChatDialogRef.current) {
      setAiState('idle');
      return;
    }
    if (isPlayingRef.current) {
      setAiState('learningVideo');
    } else {
      setAiState('idle');
    }
  };

  const playSpeech = (text: string, onEnd?: () => void) => {
    if (!('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.95;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePlay = () => {
    if (!learningVideoRef.current) return;
    if (showChatDialog) return;

    if (isPlaying) {
      learningVideoRef.current.pause();
      isPlayingRef.current = false;
      setAiState('idle');
    } else {
      void learningVideoRef.current.play();
      isPlayingRef.current = true;
      setAiState('learningVideo');
    }
    setIsPlaying(!isPlaying);
  };

  const stopRecording = () => {
    if (recordTimeoutRef.current) {
      window.clearTimeout(recordTimeoutRef.current);
      recordTimeoutRef.current = null;
    }
    recorderRef.current?.stop();
  };

  const startRecording = async () => {
    try {
      pauseLessonVideo();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recordChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setIsRecording(false);
        setAiState('generating');
        void submitRecordedAudio();
      };

      recorder.start();
      setIsRecording(true);
      setAiState('listening');
      recordTimeoutRef.current = window.setTimeout(() => stopRecording(), 30000);
    } catch (error) {
      alert('麦克风权限未开启或浏览器不支持录音');
      setAiState(showChatDialog ? 'idle' : isPlaying ? 'learningVideo' : 'idle');
      console.error(error);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  const appendMessage = (message: DialogMessage) => {
    setMessages((prev) => [...prev, message]);
  };

  const submitRecordedAudio = async () => {
    if (!currentChapter || recordChunksRef.current.length === 0) return;
    try {
      const blob = new Blob(recordChunksRef.current, { type: 'audio/webm' });
      const audioBase64 = await blobToBase64(blob);
      const sttResult = await assistantAPI.stt({ audioBase64 });
      const userText = String(sttResult.text || '').trim();
      if (!userText) {
        setAiState(showChatDialog ? 'idle' : isPlayingRef.current ? 'learningVideo' : 'idle');
        return;
      }

      appendMessage({
        id: crypto.randomUUID(),
        role: 'user',
        name: user?.name || '学生',
        content: userText,
      });
      if (sessionId) {
        void activityAPI.recordInteraction(sessionId, 'chat', { userText });
      }

      setIsAnswerLoading(true);
      setAiState('generating');
      const response = await assistantAPI.chat({
        chapterId: currentChapter.id,
        userText,
        mode: dialogMode,
        videoTime: currentTimeSec,
      });

      const assistantId = crypto.randomUUID();
      appendMessage({
        id: assistantId,
        role: 'assistant',
        name: 'AI老师',
        avatarUrl: currentChapter.teacherAvatarUrl,
        content: '',
      });

      const chunks: string[] = response.chunks || [response.answer || ''];
      for (const chunk of chunks) {
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        setMessages((prev) =>
          prev.map((item) =>
            item.id === assistantId ? { ...item, content: `${item.content}${chunk}` } : item
          )
        );
      }

      setIsAnswerLoading(false);
      const answerText = response.answer || chunks.join('');
      setAiState('speaking');
      void assistantAPI
        .tts({
          text: answerText,
          voiceId: currentChapter.ttsVoiceId,
        })
        .catch(() => undefined);

      playSpeech(answerText, () => {
        applyStateAfterSpeech();
      });

      if (sessionId) {
        void activityAPI.recordInteraction(sessionId, 'chat', {
          tokenCost: response.tokenCost || 0,
        });
      }
    } catch (error) {
      setIsAnswerLoading(false);
      setAiState(showChatDialogRef.current ? 'idle' : isPlayingRef.current ? 'learningVideo' : 'idle');
      alert('语音处理失败，请重试');
      console.error(error);
    } finally {
      recordChunksRef.current = [];
    }
  };

  const handleVoiceButton = async () => {
    if (!showChatDialog) {
      pauseLessonVideo();
      setDialogMode('proactive');
      setDialogTitle('主动提问');
      setShowChatDialog(true);
      setAiState('idle');
    }
    if (isRecording) {
      stopRecording();
      return;
    }
    await startRecording();
  };

  const closeDialog = () => {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    setShowChatDialog(false);
    setDialogMode('proactive');
    if (learningVideoRef.current) {
      void learningVideoRef.current.play();
      isPlayingRef.current = true;
      setIsPlaying(true);
      setAiState('learningVideo');
    }
  };

  if (!currentChapter) return null;

  return (
    <div className="h-screen w-screen bg-black overflow-hidden">
      <div className="h-full w-full flex items-center justify-center p-3">
        <div className="relative w-full max-w-[177vh] aspect-video bg-black rounded-xl overflow-hidden">
          {currentChapter.learningVideoUrl ? (
            <video
              ref={learningVideoRef}
              className="w-full h-full object-contain bg-black"
              src={currentChapter.learningVideoUrl}
              onClick={handleTogglePlay}
              playsInline
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl text-white">
              暂无学习视频
            </div>
          )}

          <div className="absolute right-4 bottom-4 w-[22%] max-w-[240px] aspect-square rounded-xl overflow-hidden bg-black/70 border border-white/20 pointer-events-none">
            {activeAnimation.url ? (
              <video
                ref={animationVideoRef}
                className="w-full h-full object-cover"
                muted
                playsInline
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-xs">
                AI老师动画
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={() => setShowContactDialog(true)}
        className="fixed left-6 bottom-6 z-40 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg flex items-center gap-2 transition-colors"
      >
        <span className="text-xl">📞</span>
        <span className="text-lg font-medium">联系老师</span>
      </button>

      <button
        onClick={() => {
          pauseLessonVideo();
          setDialogMode('proactive');
          setDialogTitle('主动提问');
          setShowChatDialog(true);
          setAiState('idle');
        }}
        className="fixed right-6 bottom-24 z-40 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-lg flex items-center gap-2 transition-colors"
      >
        <span className="text-xl">💬</span>
        <span className="text-lg font-medium">我要提问</span>
      </button>

      {showChatDialog && (
        <ChatDialog
          title={dialogTitle}
          messages={messages}
          isLoading={isAnswerLoading}
          hintText={dialogMode === 'question' ? '请点击语音按钮回答该问题' : undefined}
          onClose={closeDialog}
        />
      )}

      {/* 语音按钮置于最上层，对话框打开仍可点击 */}
      <button
        onClick={() => void handleVoiceButton()}
        className={`fixed right-[max(1.5rem,12vw)] bottom-[max(1.25rem,6vh)] z-[100] w-14 h-14 rounded-full shadow-lg text-white text-xl ${
          isRecording ? 'bg-red-600 animate-pulse' : 'bg-blue-600 hover:bg-blue-500'
        }`}
        title="语音输入（点击开始/结束）"
        type="button"
      >
        🎤
      </button>

      {showContactDialog && currentChapter.contactImageUrl && (
        <ContactDialog
          imageUrl={currentChapter.contactImageUrl}
          onClose={() => {
            setShowContactDialog(false);
            if (sessionId) {
              void activityAPI.recordInteraction(sessionId, 'contact');
            }
          }}
        />
      )}
    </div>
  );
}
