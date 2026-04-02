const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Token管理
export const tokenManager = {
  get: () => localStorage.getItem('token'),
  set: (token: string) => localStorage.setItem('token', token),
  remove: () => localStorage.removeItem('token'),
};

// 通用请求函数
async function request(endpoint: string, options: RequestInit = {}) {
  const token = tokenManager.get();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (options.headers) {
    Object.assign(headers, options.headers as Record<string, string>);
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
  
  return response.json();
}

// 认证API
export const authAPI = {
  register: (data: { username: string; password: string; name: string; grade: string }) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  login: (data: { username: string; password: string }) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  getProfile: () => request('/auth/profile'),
};

// 章节API
export const chapterAPI = {
  getAll: () => request('/chapters'),
  
  getById: (id: string) => request(`/chapters/${id}`),
  
  create: (data: any) =>
    request('/chapters', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  update: (id: string, data: any) =>
    request(`/chapters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  
  delete: (id: string) =>
    request(`/chapters/${id}`, {
      method: 'DELETE',
    }),
};

// 兑换码API
export const redeemCodeAPI = {
  getAll: () => request('/redeem-codes'),
  
  create: (data: { code: string; chapterIds?: string[]; maxUses?: number; expiresAt?: string }) =>
    request('/redeem-codes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  use: (code: string, chapterId: string) =>
    request('/redeem-codes/use', {
      method: 'POST',
      body: JSON.stringify({ code, chapterId }),
    }),
  
  delete: (id: string) =>
    request(`/redeem-codes/${id}`, {
      method: 'DELETE',
    }),

  update: (id: string, data: { code: string; chapterIds?: string[]; maxUses?: number; expiresAt?: string }) =>
    request(`/redeem-codes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// 活动日志API
export const activityAPI = {
  startSession: (chapterId: string) =>
    request('/activities/session', {
      method: 'POST',
      body: JSON.stringify({ chapterId }),
    }),
  
  endSession: (sessionId: string) =>
    request(`/activities/session/${sessionId}/end`, {
      method: 'PUT',
    }),
  
  recordInteraction: (sessionId: string, type: string, data?: any) =>
    request(`/activities/session/${sessionId}/interaction`, {
      method: 'POST',
      body: JSON.stringify({ type, data }),
    }),
  
  getLogs: () => request('/activities/logs'),
};

// 文件上传API
export const uploadAPI = {
  uploadFile: async (file: File) => {
    const token = tokenManager.get();
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_BASE_URL}/upload/file`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    
    return response.json();
  },
};

export const assistantAPI = {
  chat: (data: { chapterId: string; userText: string; mode?: 'proactive' | 'question'; videoTime?: number }) =>
    request('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  stt: (data: { audioBase64: string }) =>
    request('/assistant/stt', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  tts: (data: { text: string; voiceId?: string }) =>
    request('/assistant/tts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
