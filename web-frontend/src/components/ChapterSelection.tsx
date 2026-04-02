import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { Chapter } from '../types';
import { chapterAPI, redeemCodeAPI } from '../services/api';
import ContactDialog from './ContactDialog';

const grades = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'];
const semesters = ['上册', '下册'];
const units = [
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

export default function ChapterSelection({ onSelect }: { onSelect: () => void }) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [redeemCode, setRedeemCode] = useState('');
  const [showRedeemInput, setShowRedeemInput] = useState(false);
  const [showContactDialog, setShowContactDialog] = useState(false);

  const { setCurrentChapter, unlockChapter } = useStore();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await chapterAPI.getAll();
        setChapters(data);
      } catch (error: any) {
        alert('加载章节失败: ' + (error.message || '未知错误'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const currentChapter = useMemo(
    () =>
      chapters.find(
        (c) =>
          c.grade === selectedGrade &&
          c.semester === selectedSemester &&
          c.unit === selectedUnit
      ),
    [chapters, selectedGrade, selectedSemester, selectedUnit]
  );

  const handleStartLearning = () => {
    if (!selectedGrade || !selectedSemester || !selectedUnit) {
      alert('请选择完整的章节信息');
      return;
    }

    if (!currentChapter) {
      alert('该章节暂未开放');
      return;
    }

    // 显示兑换码输入
    setShowRedeemInput(true);
  };

  const handleRedeemCode = async () => {
    if (!redeemCode.trim()) {
      alert('请输入兑换码');
      return;
    }

    if (!currentChapter) {
      alert('章节不存在');
      return;
    }

    try {
      await redeemCodeAPI.use(redeemCode, currentChapter.id);
      setCurrentChapter(currentChapter);
      unlockChapter(currentChapter.id);
      onSelect();
    } catch (error: any) {
      alert('兑换失败: ' + (error.message || '兑换码无效'));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center">
        <div className="text-white text-2xl">加载章节中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-4xl w-full">
        <h1 className="text-4xl font-bold text-center mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          互动作文学习工具
        </h1>

        {!showRedeemInput ? (
          <>
            {/* 年级选择 */}
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-3 text-gray-700">选择年级</h2>
              <div className="grid grid-cols-3 gap-3">
                {grades.map((grade) => (
                  <button
                    key={grade}
                    onClick={() => setSelectedGrade(grade)}
                    className={`py-4 px-6 rounded-xl text-lg font-medium transition-all ${
                      selectedGrade === grade
                        ? 'bg-blue-600 text-white shadow-lg scale-105'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            {/* 学期选择 */}
            {selectedGrade && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3 text-gray-700">选择学期</h2>
                <div className="grid grid-cols-2 gap-3">
                  {semesters.map((semester) => (
                    <button
                      key={semester}
                      onClick={() => setSelectedSemester(semester)}
                      className={`py-4 px-6 rounded-xl text-lg font-medium transition-all ${
                        selectedSemester === semester
                          ? 'bg-purple-600 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {semester}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 单元选择 */}
            {selectedSemester && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3 text-gray-700">选择单元</h2>
                <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                  {units.map((unit) => (
                    <button
                      key={unit}
                      onClick={() => setSelectedUnit(unit)}
                      className={`py-4 px-6 rounded-xl text-lg font-medium transition-all ${
                        selectedUnit === unit
                          ? 'bg-pink-600 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 开始学习按钮 */}
            {selectedUnit && (
              <button
                onClick={handleStartLearning}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl text-xl font-bold hover:shadow-2xl transition-all transform hover:scale-105"
              >
                开始学习
              </button>
            )}
          </>
        ) : (
          <>
            {/* 兑换码输入 */}
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">
                请输入兑换码
              </h2>
              <p className="text-gray-600 mb-6">
                已选择：{selectedGrade} - {selectedSemester} - {selectedUnit}
              </p>

              <input
                type="text"
                value={redeemCode}
                onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
                placeholder="输入兑换码"
                className="w-full px-6 py-4 text-xl text-center border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none mb-4 uppercase tracking-wider"
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setShowRedeemInput(false)}
                  className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 text-lg font-medium transition-colors"
                >
                  返回
                </button>
                <button
                  onClick={() => void handleRedeemCode()}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg text-lg font-medium transition-all"
                >
                  确认兑换
                </button>
              </div>

              <button
                onClick={() => setShowContactDialog(true)}
                className="mt-4 text-sm text-blue-600 hover:text-blue-700 underline"
              >
                我要联系老师获取兑换码
              </button>
            </div>
          </>
        )}
      </div>

      {showContactDialog && currentChapter?.contactImageUrl && (
        <ContactDialog
          imageUrl={currentChapter.contactImageUrl}
          onClose={() => setShowContactDialog(false)}
        />
      )}
    </div>
  );
}
