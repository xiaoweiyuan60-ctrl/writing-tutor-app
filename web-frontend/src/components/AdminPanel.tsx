import { useState, useEffect } from 'react';
import { chapterAPI, redeemCodeAPI, activityAPI } from '../services/api';
import type { AiAnimationConfig, AnimationClip } from '../types';
import { parseSrtContent } from '../utils/srt';

const emptyAnimationConfig = (): AiAnimationConfig => ({
  listening: [],
  learningVideo: [],
  generating: [],
  speaking: [],
  idle: [],
});

const AI_ANIMATION_SECTIONS: { key: keyof AiAnimationConfig; label: string; hint: string }[] = [
  {
    key: 'listening',
    label: '用户语音输入时',
    hint: '显示在录制/语音输入过程中，学习区视频会暂停',
  },
  {
    key: 'learningVideo',
    label: '学习区视频播放时',
    hint: '主学习视频正在播放时的小窗动画（按事件自动切换，无需配时间戳）',
  },
  {
    key: 'generating',
    label: '生成回答与回答音频时',
    hint: '问题回答页中，AI 正在生成文字或准备音频时',
  },
  {
    key: 'speaking',
    label: '朗读回答音频时',
    hint: '教师语音播报过程中',
  },
  {
    key: 'idle',
    label: '画面静止时',
    hint: '学习视频暂停且未在朗读/生成/录音时',
  },
];

function makeClip(partial?: Partial<AnimationClip>): AnimationClip {
  return {
    id: partial?.id || crypto.randomUUID(),
    url: partial?.url || '',
    loop: partial?.loop !== false,
    start: partial?.start,
    end: partial?.end,
  };
}

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'chapters' | 'codes' | 'users'>('chapters');

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyHeight = document.body.style.height;
    const prevHtmlHeight = document.documentElement.style.height;

    document.body.style.overflow = 'auto';
    document.documentElement.style.overflow = 'auto';
    document.body.style.height = 'auto';
    document.documentElement.style.height = 'auto';

    const forceWheelScroll = (event: WheelEvent) => {
      window.scrollBy({ top: event.deltaY, behavior: 'auto' });
    };

    window.addEventListener('wheel', forceWheelScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', forceWheelScroll);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.height = prevBodyHeight;
      document.documentElement.style.height = prevHtmlHeight;
    };
  }, []);

  return (
    <div className="relative z-50 bg-white min-h-screen overflow-y-auto pb-8">
      {/* 顶部导航 */}
      <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 z-10">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold">管理后台</h1>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-colors"
          >
            返回
          </button>
        </div>
      </div>

      {/* 标签页 */}
      <div className="border-b bg-white sticky top-[96px] z-10">
        <div className="max-w-7xl mx-auto flex gap-4 p-4">
          <button
            onClick={() => setActiveTab('chapters')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'chapters'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            章节管理
          </button>
          <button
            onClick={() => setActiveTab('codes')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'codes'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            兑换码管理
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'users'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            用户日志
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      <div
        className="max-w-7xl mx-auto p-6"
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        {activeTab === 'chapters' && <ChapterManagement />}
        {activeTab === 'codes' && <CodeManagement />}
        {activeTab === 'users' && <UserLogs />}
      </div>

      {/* 滚动兜底按钮：当滚轮失效时也可上下移动 */}
      <div className="fixed right-4 bottom-6 z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => window.scrollBy({ top: -400, behavior: 'smooth' })}
          className="w-11 h-11 rounded-full bg-gray-800 text-white shadow-lg hover:bg-gray-700"
          title="向上滚动"
        >
          ↑
        </button>
        <button
          type="button"
          onClick={() => window.scrollBy({ top: 400, behavior: 'smooth' })}
          className="w-11 h-11 rounded-full bg-gray-800 text-white shadow-lg hover:bg-gray-700"
          title="向下滚动"
        >
          ↓
        </button>
      </div>
    </div>
  );
}

function ChapterManagement() {
  const [chapters, setChapters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingChapter, setEditingChapter] = useState<any>(null);

  useEffect(() => {
    loadChapters();
  }, []);

  const loadChapters = async () => {
    setLoading(true);
    try {
      const data = await chapterAPI.getAll();
      setChapters(data);
    } catch (error: any) {
      alert('加载失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个章节吗？')) return;
    
    try {
      await chapterAPI.delete(id);
      alert('删除成功！');
      loadChapters();
    } catch (error: any) {
      alert('删除失败: ' + error.message);
    }
  };

  if (loading) {
    return <div className="text-center py-8">加载中...</div>;
  }

  if (showCreateForm || editingChapter) {
    return (
      <ChapterForm
        chapter={editingChapter}
        onSave={() => {
          setShowCreateForm(false);
          setEditingChapter(null);
          loadChapters();
        }}
        onCancel={() => {
          setShowCreateForm(false);
          setEditingChapter(null);
        }}
      />
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">章节列表</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          + 添加章节
        </button>
      </div>

      {chapters.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          暂无章节，点击"添加章节"创建第一个章节
        </div>
      ) : (
        <div className="grid gap-4">
          {chapters.map((chapter) => (
            <div
              key={chapter.id}
              className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-300 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold mb-2">
                    {chapter.grade} - {chapter.semester} - {chapter.unit}
                  </h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>📹 视频：{chapter.learningVideoUrl ? '已上传' : '未上传'}</p>
                    <p>📝 问答事件：{chapter.questionEvents?.length || 0} 个</p>
                    <p>🎭 动画配置：{chapter.aiAnimationConfig ? '已配置' : '未配置'}</p>
                    <p>💬 AI配置：{chapter.chatPrompt ? '已配置' : '未配置'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingChapter(chapter)}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(chapter.id)}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ChapterForm({ chapter, onSave, onCancel }: any) {
  const [questionEvents, setQuestionEvents] = useState<any[]>(chapter?.questionEvents || []);
  const [scriptCues, setScriptCues] = useState<any[]>(chapter?.scriptCues || []);
  const [aiAnimationConfig, setAiAnimationConfig] = useState<AiAnimationConfig>(() => {
    const raw = chapter?.aiAnimationConfig;
    if (raw && typeof raw === 'object') {
      const base = emptyAnimationConfig();
      (Object.keys(base) as (keyof AiAnimationConfig)[]).forEach((k) => {
        const arr = raw[k];
        base[k] = Array.isArray(arr)
          ? arr.map((c: AnimationClip) => makeClip(c)).filter((c: AnimationClip) => c.url.trim())
          : [];
      });
      return base;
    }
    return emptyAnimationConfig();
  });
  const [formData, setFormData] = useState({
    grade: chapter?.grade || '三年级',
    semester: chapter?.semester || '上册',
    unit: chapter?.unit || '第一单元同步作文',
    learningVideoUrl: chapter?.learningVideoUrl || '',
    contactImageUrl: chapter?.contactImageUrl || '',
    teacherAvatarUrl: chapter?.teacherAvatarUrl || '',
    ttsVoiceId: chapter?.ttsVoiceId || '',
    chatPrompt: chapter?.chatPrompt || '你是小雨老师，一位温柔有耐心的女老师。',
    feedbackPrompt: chapter?.feedbackPrompt || '请根据学生的回答给予鼓励性的反馈。',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...formData,
        questionEvents,
        scriptCues,
        aiAnimationConfig,
      };
      if (chapter) {
        await chapterAPI.update(chapter.id, payload);
        alert('更新成功！');
      } else {
        await chapterAPI.create(payload);
        alert('创建成功！');
      }
      onSave();
    } catch (error: any) {
      alert('保存失败: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">
        {chapter ? '编辑章节' : '创建章节'}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 max-w-2xl pr-2"
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        <div>
          <label className="block font-medium mb-2">年级</label>
          <select
            value={formData.grade}
            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          >
            {['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'].map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-medium mb-2">学期</label>
          <select
            value={formData.semester}
            onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          >
            <option value="上册">上册</option>
            <option value="下册">下册</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-2">单元</label>
          <input
            type="text"
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-2">学习视频URL</label>
          <input
            type="text"
            value={formData.learningVideoUrl}
            onChange={(e) => setFormData({ ...formData, learningVideoUrl: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">联系方式图片URL</label>
          <input
            type="text"
            value={formData.contactImageUrl}
            onChange={(e) => setFormData({ ...formData, contactImageUrl: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">老师头像URL</label>
          <input
            type="text"
            value={formData.teacherAvatarUrl}
            onChange={(e) => setFormData({ ...formData, teacherAvatarUrl: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">MiniMax VoiceId</label>
          <input
            type="text"
            value={formData.ttsVoiceId}
            onChange={(e) => setFormData({ ...formData, ttsVoiceId: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">AI对话提示词</label>
          <textarea
            value={formData.chatPrompt}
            onChange={(e) => setFormData({ ...formData, chatPrompt: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg h-24"
          />
        </div>

        <div>
          <label className="block font-medium mb-2">问题反馈提示词</label>
          <textarea
            value={formData.feedbackPrompt}
            onChange={(e) => setFormData({ ...formData, feedbackPrompt: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg h-24"
          />
        </div>

        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="block font-medium">问题事件时间轴（可视化）</label>
            <button
              type="button"
              onClick={() =>
                setQuestionEvents((prev) => [
                  ...prev,
                  { id: crypto.randomUUID(), timestamp: 0, question: '', feedbackPrompt: '' },
                ])
              }
              className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
            >
              + 添加问题
            </button>
          </div>
          <div className="space-y-2">
            {questionEvents.map((item, index) => (
              <div key={item.id || index} className="grid grid-cols-12 gap-2">
                <input
                  type="number"
                  min={0}
                  value={item.timestamp}
                  onChange={(e) =>
                    setQuestionEvents((prev) =>
                      prev.map((row, i) =>
                        i === index ? { ...row, timestamp: Number(e.target.value) } : row
                      )
                    )
                  }
                  className="col-span-2 px-3 py-2 border rounded-lg"
                  placeholder="秒"
                />
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) =>
                    setQuestionEvents((prev) =>
                      prev.map((row, i) => (i === index ? { ...row, question: e.target.value } : row))
                    )
                  }
                  className="col-span-8 px-3 py-2 border rounded-lg"
                  placeholder="问题内容"
                />
                <button
                  type="button"
                  onClick={() => setQuestionEvents((prev) => prev.filter((_, i) => i !== index))}
                  className="col-span-2 px-2 py-2 bg-red-100 text-red-700 rounded-lg"
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <label className="block font-medium">视频文案时间轴（可视化）</label>
            <div className="flex flex-wrap gap-2 items-center">
              <label className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded cursor-pointer text-sm hover:bg-emerald-200">
                导入 .srt 字幕
                <input
                  type="file"
                  accept=".srt,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const input = e.target;
                    const file = input.files?.[0];
                    if (!file) return;
                    void (async () => {
                      try {
                        const text = await file.text();
                        const cues = parseSrtContent(text);
                        if (!cues.length) {
                          alert('未能从文件中解析出字幕条目，请检查 SRT 格式');
                          return;
                        }
                        if (
                          scriptCues.length > 0 &&
                          !confirm(`将用字幕中的 ${cues.length} 条覆盖当前文案时间轴，确定吗？`)
                        ) {
                          input.value = '';
                          return;
                        }
                        setScriptCues(cues);
                        alert(`已导入 ${cues.length} 条字幕文案`);
                      } catch (err) {
                        console.error(err);
                        alert('读取字幕文件失败');
                      } finally {
                        input.value = '';
                      }
                    })();
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setScriptCues((prev) => [
                    ...prev,
                    { id: crypto.randomUUID(), start: 0, end: 0, text: '' },
                  ])
                }
                className="px-3 py-1 bg-green-100 text-green-700 rounded"
              >
                + 添加文案段
              </button>
            </div>
          </div>
          <div className="space-y-2">
            {scriptCues.map((item, index) => (
              <div key={item.id || index} className="grid grid-cols-12 gap-2">
                <input
                  type="number"
                  min={0}
                  value={item.start}
                  onChange={(e) =>
                    setScriptCues((prev) =>
                      prev.map((row, i) => (i === index ? { ...row, start: Number(e.target.value) } : row))
                    )
                  }
                  className="col-span-2 px-3 py-2 border rounded-lg"
                  placeholder="开始秒"
                />
                <input
                  type="number"
                  min={0}
                  value={item.end}
                  onChange={(e) =>
                    setScriptCues((prev) =>
                      prev.map((row, i) => (i === index ? { ...row, end: Number(e.target.value) } : row))
                    )
                  }
                  className="col-span-2 px-3 py-2 border rounded-lg"
                  placeholder="结束秒"
                />
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) =>
                    setScriptCues((prev) =>
                      prev.map((row, i) => (i === index ? { ...row, text: e.target.value } : row))
                    )
                  }
                  className="col-span-6 px-3 py-2 border rounded-lg"
                  placeholder="该时间段文案内容"
                />
                <button
                  type="button"
                  onClick={() => setScriptCues((prev) => prev.filter((_, i) => i !== index))}
                  className="col-span-2 px-2 py-2 bg-red-100 text-red-700 rounded-lg"
                >
                  删除
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border rounded-lg p-4 space-y-6">
          <div>
            <label className="block font-medium mb-1">AI 动画配置（可视化）</label>
            <p className="text-sm text-gray-500 mb-4">
              按学习场景配置小窗动画视频地址；事件由系统自动切换，无需配置时间戳。每类可添加多条时默认播放第一条并循环。
            </p>
          </div>
          {AI_ANIMATION_SECTIONS.map(({ key, label, hint }) => (
            <div key={key} className="border-t border-gray-100 pt-4 first:border-t-0 first:pt-0">
              <div className="mb-2">
                <span className="font-medium text-gray-900">{label}</span>
                <p className="text-xs text-gray-500 mt-0.5">{hint}</p>
              </div>
              <div className="space-y-2">
                {(aiAnimationConfig[key] || []).map((clip, index) => (
                  <div key={clip.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="url"
                      value={clip.url}
                      placeholder="视频 URL（mp4 等）"
                      onChange={(e) =>
                        setAiAnimationConfig((prev) => {
                          const next = { ...prev, [key]: [...prev[key]] };
                          next[key][index] = { ...next[key][index], url: e.target.value };
                          return next;
                        })
                      }
                      className="col-span-8 px-3 py-2 border rounded-lg text-sm"
                    />
                    <label className="col-span-2 flex items-center gap-2 text-sm text-gray-700 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={clip.loop !== false}
                        onChange={(e) =>
                          setAiAnimationConfig((prev) => {
                            const next = { ...prev, [key]: [...prev[key]] };
                            next[key][index] = { ...next[key][index], loop: e.target.checked };
                            return next;
                          })
                        }
                      />
                      循环
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setAiAnimationConfig((prev) => ({
                          ...prev,
                          [key]: prev[key].filter((_, i) => i !== index),
                        }))
                      }
                      className="col-span-2 px-2 py-2 bg-red-100 text-red-700 rounded-lg text-sm"
                    >
                      删除
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setAiAnimationConfig((prev) => ({
                      ...prev,
                      [key]: [...prev[key], makeClip()],
                    }))
                  }
                  className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded text-sm"
                >
                  + 添加该场景视频
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? '保存中...' : '保存'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}

function CodeManagement() {
  const [codes, setCodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCode, setNewCode] = useState('');

  useEffect(() => {
    loadCodes();
  }, []);

  const loadCodes = async () => {
    setLoading(true);
    try {
      const data = await redeemCodeAPI.getAll();
      setCodes(data);
    } catch (error: any) {
      alert('加载失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    try {
      await redeemCodeAPI.create({ code: newCode.toUpperCase() });
      alert('创建成功！');
      setNewCode('');
      setShowCreateForm(false);
      loadCodes();
    } catch (error: any) {
      alert('创建失败: ' + error.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个兑换码吗？')) return;

    try {
      await redeemCodeAPI.delete(id);
      alert('删除成功！');
      loadCodes();
    } catch (error: any) {
      alert('删除失败: ' + error.message);
    }
  };

  const handleEdit = async (item: any) => {
    const nextCode = prompt('请输入新的兑换码', item.code);
    if (!nextCode) return;
    try {
      await redeemCodeAPI.update(item.id, {
        code: nextCode.toUpperCase(),
        chapterIds: item.chapterIds,
        maxUses: item.maxUses,
        expiresAt: item.expiresAt,
      });
      alert('修改成功！');
      loadCodes();
    } catch (error: any) {
      alert('修改失败: ' + error.message);
    }
  };

  if (loading) {
    return <div className="text-center py-8">加载中...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">兑换码列表</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          + 生成兑换码
        </button>
      </div>

      {showCreateForm && (
        <form onSubmit={handleCreate} className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex gap-3">
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              className="flex-1 px-4 py-2 border rounded-lg"
              placeholder="输入兑换码（如：DEMO2024）"
              required
            />
            <button
              type="submit"
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              创建
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-6 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
            >
              取消
            </button>
          </div>
        </form>
      )}

      {codes.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          暂无兑换码，点击"生成兑换码"创建第一个
        </div>
      ) : (
        <div className="grid gap-4">
          {codes.map((item) => (
            <div
              key={item.id}
              className="bg-white border-2 border-gray-200 rounded-xl p-6"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-mono font-bold mb-2">{item.code}</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>👥 使用次数：{item.usedBy?.length || 0} 人</p>
                    <p>📚 适用章节：{item.chapterIds?.length > 0 ? '指定章节' : '全部章节'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => void handleEdit(item)}
                    className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                  >
                    修改
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function UserLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await activityAPI.getLogs();
      setLogs(data);
    } catch (error: any) {
      alert('加载失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">加载中...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">用户学习日志</h2>

      {logs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          暂无用户数据
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-white border-2 border-gray-200 rounded-xl">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">姓名</th>
                <th className="px-4 py-3 text-left">年级</th>
                <th className="px-4 py-3 text-left">累积时长(分)</th>
                <th className="px-4 py-3 text-left">对话次数</th>
                <th className="px-4 py-3 text-left">学习章节数</th>
                <th className="px-4 py-3 text-left">最后登录</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((user, index) => (
                <tr key={index} className="border-t border-gray-200">
                  <td className="px-4 py-3 font-medium">{user.name}</td>
                  <td className="px-4 py-3">{user.grade}</td>
                  <td className="px-4 py-3">{Math.floor((user.stats?.totalTime || 0) / 60)}</td>
                  <td className="px-4 py-3">{user.stats?.dialogRounds || 0}</td>
                  <td className="px-4 py-3">{user.stats?.learnedChapters?.length || 0}</td>
                  <td className="px-4 py-3">{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
