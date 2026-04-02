import { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import ChapterSelection from './components/ChapterSelection';
import LearningScreen from './components/LearningScreen';
import AdminPanel from './components/AdminPanel';
import LoginPage from './components/Auth/LoginPage';
import RegisterPage from './components/Auth/RegisterPage';
import { tokenManager, authAPI } from './services/api';

function App() {
  const { user, setUser, currentChapter } = useStore();
  const [showLearning, setShowLearning] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 检查是否已登录
    const checkAuth = async () => {
      const token = tokenManager.get();
      if (token) {
        try {
          const userData = await authAPI.getProfile();
          setUser(userData);
        } catch (error) {
          tokenManager.remove();
        }
      }
      setIsLoading(false);
    };

    checkAuth();

    // 强制横屏
    const lockOrientation = async () => {
      try {
        const orientation = screen.orientation as ScreenOrientation & {
          lock?: (orientation: string) => Promise<void>;
        };
        if (orientation && orientation.lock) {
          await orientation.lock('landscape');
        }
      } catch (err) {
        console.log('屏幕方向锁定不支持:', err);
      }
    };

    lockOrientation();

    // 监听键盘快捷键打开管理后台
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        if (user?.isAdmin) {
          setShowAdmin(true);
        } else {
          alert('仅管理员可访问');
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [setUser, user]);

  const handleLoginSuccess = (userData: any) => {
    setUser(userData);
  };

  const handleRegisterSuccess = (userData: any) => {
    setUser(userData);
  };

  const handleSelectChapter = () => {
    setShowLearning(true);
  };

  const handleBackToSelection = () => {
    setShowLearning(false);
  };

  const handleLogout = () => {
    tokenManager.remove();
    setUser(null);
    setShowAdmin(false);
    setShowLearning(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500">
        <div className="text-white text-2xl">加载中...</div>
      </div>
    );
  }

  // 未登录：显示登录/注册页面
  if (!user) {
    if (authMode === 'register') {
      return (
        <RegisterPage
          onRegisterSuccess={handleRegisterSuccess}
          onSwitchToLogin={() => setAuthMode('login')}
        />
      );
    }
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => setAuthMode('register')}
      />
    );
  }

  // 已登录：显示主界面
  if (showAdmin) {
    return <AdminPanel onClose={() => setShowAdmin(false)} />;
  }

  if (showLearning && currentChapter) {
    return (
      <div className="relative">
        <LearningScreen />
        {/* 返回按钮 */}
        <button
          onClick={handleBackToSelection}
          className="fixed top-4 left-4 z-50 px-4 py-2 bg-gray-800 bg-opacity-70 text-white rounded-lg hover:bg-opacity-90 transition-all"
        >
          ← 返回选择
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <ChapterSelection onSelect={handleSelectChapter} />
      
      {/* 用户信息和退出按钮 */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-white bg-opacity-90 px-4 py-2 rounded-lg shadow-lg">
        <span className="text-gray-700">
          👤 {user.name} {user.isAdmin && '(管理员)'}
        </span>
        <button
          onClick={handleLogout}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          退出
        </button>
      </div>
      
      {/* 管理后台入口按钮（仅管理员可见） */}
      {user.isAdmin && (
        <button
          onClick={() => setShowAdmin(true)}
          className="fixed bottom-4 right-4 w-12 h-12 bg-gray-800 bg-opacity-50 hover:bg-opacity-70 text-white rounded-full flex items-center justify-center text-2xl transition-all"
          title="管理后台 (Ctrl+Shift+A)"
        >
          ⚙️
        </button>
      )}
    </div>
  );
}

export default App;
