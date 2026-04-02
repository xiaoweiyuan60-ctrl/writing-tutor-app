import { useEffect, useRef } from 'react';

export interface DialogMessage {
  id: string;
  role: 'user' | 'assistant';
  name: string;
  avatarUrl?: string;
  content: string;
}

interface Props {
  title: string;
  messages: DialogMessage[];
  isLoading: boolean;
  hintText?: string;
  onClose: () => void;
}

export default function ChatDialog({ title, messages, isLoading, hintText, onClose }: Props) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black bg-opacity-70 backdrop-blur-sm" />

      <div className="relative bg-white rounded-2xl w-full max-w-4xl h-[80vh] mx-4 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="text-sm opacity-90">{hintText || '点击右下角语音按钮说话（最长30秒）'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
          >
            <span className="text-2xl">←</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[70%] px-4 py-3 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-800'
                }`}
              >
                <p className="text-xs mb-1 opacity-70">{message.name}</p>
                <p className="text-lg whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-200 px-4 py-3 rounded-2xl">
                <span className="text-gray-500">老师正在生成回答...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-5 border-t text-sm text-gray-500">
          仅支持语音输入。请点击AI老师左侧语音按钮开始/结束录音。
        </div>
      </div>
    </div>
  );
}
