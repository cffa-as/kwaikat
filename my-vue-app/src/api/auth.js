import axios from 'axios';

const API_URL = 'http://localhost:8000';

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 认证相关
export const register = (username, email, password) => {
  return axiosInstance.post('/register', { username, email, password });
};

export const login = (username, password) => {
  return axiosInstance.post('/login', { username, password });
};

// 会话管理
export const createConversation = (title = null) => {
  return axiosInstance.post('/conversations/new', title ? { title } : {});
};

export const updateConversationTitle = (conversationId, title) => {
  return axiosInstance.put(`/conversations/${conversationId}/title`, { title });
};

export const getConversations = () => {
  return axiosInstance.get('/conversations');
};

export const deleteConversation = (conversationId) => {
  return axiosInstance.delete(`/conversations/${conversationId}`);
};

// 聊天相关
export const askQuestion = async (question, conversationId = null, retries = 3) => {
  const data = { question };
  if (conversationId) {
    data.conversation_id = conversationId;
  }

  for (let i = 0; i < retries; i++) {
    try {
      const response = await axiosInstance.post('/ask', data);
      // 检查响应是否有效
      if (response.answer && response.answer !== "Sorry, I'm not able to provide an answer to that question.") {
        return response;
      }
      // 如果响应无效但还有重试次数，等待后重试
      if (i < retries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        continue;
      }
    } catch (error) {
      if (error.response?.status === 500 && i < retries - 1) {
        // 服务器错误，等待后重试
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
        continue;
      }
      throw error;
    }
  }
  
  throw new Error('无法获取有效回答，请稍后重试');
};

// 流式问答
export const askQuestionStream = async (question, conversationId, onChunk, onComplete, onError) => {
  const token = localStorage.getItem('token');
  const API_URL = 'http://localhost:8000';
  
  const data = { question };
  if (conversationId) {
    data.conversation_id = conversationId;
  }

  try {
    const response = await fetch(`${API_URL}/ask/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullAnswer = '';

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const content = line.slice(6);
          if (content === '[DONE]') {
            if (onComplete) onComplete(fullAnswer);
            return fullAnswer;
          }
          fullAnswer += content;
          if (onChunk) onChunk(content, fullAnswer);
        }
      }
    }

    if (onComplete) onComplete(fullAnswer);
    return fullAnswer;
  } catch (error) {
    if (onError) onError(error);
    throw error;
  }
};

export const getChatHistory = (conversationId = null) => {
  if (conversationId) {
    return axiosInstance.get(`/chat-history/${conversationId}`);
  }
  return axiosInstance.get('/chat-history');
};

export default axiosInstance; 