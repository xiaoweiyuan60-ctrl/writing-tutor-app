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

  const activeAnimationUrl = useMemo(() => {
    if (!currentChapter) return '';

    const clips = currentChapter.aiAnimationConfig?.[aiState] || [];
    if (aiState === 'learningVideo') {
      const inRange = clips.find((clip) => {
        if (typeof clip.start !== 'number' || typeof clip.end !== 'number') return false;
        return currentTimeSec >= clip.start && currentTimeSec <= clip.end;
      });
      if (inRange) return inRange.url;
    }
    return clips[0]?.url || '';
  }, [aiState, currentChapter, currentTimeSec]);

  useEffect(() => {
    if (!animationVideoRef.current || !activeAnimationUrl) return;
    animationVideoRef.current.src = activeAnimationUrl;
    animationVideoRef.current.loop = true;
    void animationVideoRef.current.play();
  }, [activeAnimationUrl]);

  const handleTogglePlay = () => {
    if (!learningVideoRef.current) return;

    if (isPlaying) {
      learningVideoRef.current.pause();
      setAiState('idle');
    } else {
      void learningVideoRef.current.play();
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
      setAiState('idle');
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

  const playSpeech = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const submitRecordedAudio = async () => {
    if (!currentChapter || recordChunksRef.current.length === 0) return;
    try {
      const blob = new Blob(recordChunksRef.current, { type: 'audio/webm' });
      const audioBase64 = await blobToBase64(blob);
      const sttResult = await assistantAPI.stt({ audioBase64 });
      const userText = String(sttResult.text || '').trim();
      if (!userText) {
        setAiState('idle');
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
        // 分段输出，单段不超过50字（后端已保证）
        // eslint-disable-next-line no-await-in-loop
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        setMessages((prev) =>
          prev.map((item) =>
            item.id === assistantId ? { ...item, content: `${item.content}${chunk}` } : item
          )
        );
      }
      setAiState('speaking');
      playSpeech(response.answer || chunks.join(''));
      void assistantAPI
        .tts({
          text: response.answer || chunks.join(''),
          voiceId: currentChapter.ttsVoiceId,
        })
        .catch(() => undefined);
      if (sessionId) {
        void activityAPI.recordInteraction(sessionId, 'chat', {
          tokenCost: response.tokenCost || 0,
        });
      }
      setIsAnswerLoading(false);
      setAiState(showChatDialog ? 'idle' : isPlaying ? 'learningVideo' : 'idle');
    } catch (error) {
      setIsAnswerLoading(false);
      setAiState('idle');
      alert('语音处理失败，请重试');
      console.error(error);
    } finally {
      recordChunksRef.current = [];
    }
  };

  const handleVoiceButton = async () => {
    if (!showChatDialog) {
      learningVideoRef.current?.pause();
      setIsPlaying(false);
      setDialogMode('proactive');
      setDialogTitle('主动提问');
      setShowChatDialog(true);
    }
    if (isRecording) {
      stopRecording();
      return;
    }
    await startRecording();
  };

  const closeDialog = () => {
    setShowChatDialog(false);
    setDialogMode('proactive');
    if (learningVideoRef.current) {
      void learningVideoRef.current.play();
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

          <div className="absolute right-4 bottom-4 w-[22%] max-w-[240px] aspect-square rounded-xl overflow-hidden bg-black/70 border border-white/20">
            {activeAnimationUrl ? (
              <video
                ref={animationVideoRef}
                className="w-full h-full object-cover"
                loop
                muted
                playsInline
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-xs">
                AI老师动画
              </div>
            )}
          </div>

          <button
            onClick={() => void handleVoiceButton()}
            className={`absolute right-[24%] bottom-8 w-14 h-14 rounded-full shadow-lg text-white text-xl ${
              isRecording ? 'bg-red-600 animate-pulse' : 'bg-blue-600'
            }`}
            title="语音输入（点击开始/结束）"
          >
            🎤
          </button>
        </div>
      </div>

      <button
        onClick={() => setShowContactDialog(true)}
        className="fixed left-6 bottom-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg flex items-center gap-2 transition-colors"
      >
        <span className="text-xl">📞</span>
        <span className="text-lg font-medium">联系老师</span>
      </button>

      <button
        onClick={() => {
          setDialogMode('proactive');
          setDialogTitle('主动提问');
          setShowChatDialog(true);
          learningVideoRef.current?.pause();
          setIsPlaying(false);
        }}
        className="fixed right-6 bottom-6 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-lg flex items-center gap-2 transition-colors"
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
