import { useState } from 'react';
import { TimestampEvent } from '../types';

interface Props {
  event: TimestampEvent;
  onClose: () => void;
}

export default function QuestionDialog({ event, onClose }: Props) {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async () => {
    // 模拟AI反馈
    const responses = [
      '很好！你观察得很仔细。',
      '不错的回答！继续加油。',
      '你的想法很有创意！',
      '回答得很好，继续保持。',
    ];
    
    const randomFeedback = responses[Math.floor(Math.random() * responses.length)];
    setFeedback(randomFeedback);
    setIsSubmitted(true);

    // 语音朗读反馈（如果支持）
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(randomFeedback);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleContinue = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 背景虚化 */}
      <div className="absolute inset-0 bg-black bg-opacity-70 backdrop-blur-sm" onClick={onClose} />
      
      {/* 对话框 */}
      <div className="relative bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {event.questionContent?.question}
        </h2>

        {!isSubmitted ? (
          <>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              className="w-full h-40 p-4 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none text-lg"
              placeholder="在这里输入你的回答..."
            />

            <div className="mt-6 flex gap-4">
              <button
                onClick={handleSubmit}
                disabled={!answer.trim()}
                className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-lg font-medium transition-colors"
              >
                提交回答
              </button>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-lg font-medium transition-colors"
              >
                跳过
              </button>
            </div>

            {event.questionContent?.answerHints && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800 font-medium mb-2">💡 提示：</p>
                <ul className="list-disc list-inside text-blue-700">
                  {event.questionContent.answerHints.map((hint, index) => (
                    <li key={index}>{hint}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-4 p-6 bg-green-50 border-2 border-green-200 rounded-lg">
              <p className="text-lg text-gray-700 mb-2">
                <span className="font-bold">你的回答：</span>
                {answer}
              </p>
              <p className="text-lg text-green-800 mt-4">
                <span className="font-bold">小雨老师：</span>
                {feedback}
              </p>
            </div>

            <button
              onClick={handleContinue}
              className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 text-lg font-medium transition-colors"
            >
              继续学习
            </button>
          </>
        )}
      </div>
    </div>
  );
}
