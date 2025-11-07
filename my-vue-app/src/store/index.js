import { createStore } from 'vuex';
import { 
  login, 
  register, 
  askQuestion,
  askQuestionStream,
  getChatHistory,
  createConversation,
  updateConversationTitle,
  getConversations,
  deleteConversation
} from '../api/auth';

export default createStore({
  state: {
    user: null,
    token: localStorage.getItem('token') || null,
    conversations: [],
    currentConversation: null,
    chatHistory: [],
    loading: false,
    error: null
  },
  
  mutations: {
    SET_USER(state, user) {
      state.user = user;
    },
    SET_TOKEN(state, token) {
      state.token = token;
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    },
    SET_CONVERSATIONS(state, conversations) {
      state.conversations = conversations;
    },
    ADD_CONVERSATION(state, conversation) {
      state.conversations.unshift(conversation);
    },
    UPDATE_CONVERSATION(state, { conversationId, title }) {
      const conversation = state.conversations.find(c => c.conversation_id === conversationId);
      if (conversation) {
        conversation.title = title;
      }
    },
    REMOVE_CONVERSATION(state, conversationId) {
      state.conversations = state.conversations.filter(c => c.conversation_id !== conversationId);
      if (state.currentConversation?.conversation_id === conversationId) {
        state.currentConversation = null;
        state.chatHistory = [];
      }
    },
    SET_CURRENT_CONVERSATION(state, conversation) {
      state.currentConversation = conversation;
    },
    SET_CHAT_HISTORY(state, history) {
      state.chatHistory = history;
    },
    ADD_CHAT_MESSAGE(state, message) {
      state.chatHistory.push(message);
    },
    SET_LOADING(state, status) {
      state.loading = status;
    },
    SET_ERROR(state, error) {
      state.error = error;
    }
  },
  
  actions: {
    async login({ commit }, { username, password }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        const response = await login(username, password);
        commit('SET_TOKEN', response.access_token);
        commit('SET_USER', { username });
        return response;
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '登录失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    async register({ commit }, { username, email, password }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        const response = await register(username, email, password);
        return response;
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '注册失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    async createNewConversation({ commit }, title = null) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        const response = await createConversation(title);
        const conversation = {
          conversation_id: response.conversation_id,
          title: response.title || '新会话'
        };
        commit('ADD_CONVERSATION', conversation);
        commit('SET_CURRENT_CONVERSATION', conversation);
        commit('SET_CHAT_HISTORY', []);
        return conversation;
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '创建会话失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async updateConversationTitle({ commit }, { conversationId, title }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        await updateConversationTitle(conversationId, title);
        commit('UPDATE_CONVERSATION', { conversationId, title });
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '更新会话标题失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async fetchConversations({ commit }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        const conversations = await getConversations();
        commit('SET_CONVERSATIONS', conversations);
        return conversations;
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '获取会话列表失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async deleteConversation({ commit }, conversationId) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        await deleteConversation(conversationId);
        commit('REMOVE_CONVERSATION', conversationId);
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '删除会话失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    async askQuestion({ commit, state }, question) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        const response = await askQuestion(
          question, 
          state.currentConversation?.conversation_id
        );
        const message = {
          question,
          answer: response.answer,
          timestamp: new Date().toISOString()
        };
        commit('ADD_CHAT_MESSAGE', message);
        return response;
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '提问失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    async askQuestionStream({ commit, state }, { question, onChunk }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        
        // 添加用户消息和空的AI消息（用于流式更新）
        const message = {
          question,
          answer: '',
          timestamp: new Date().toISOString(),
          isStreaming: true
        };
        commit('ADD_CHAT_MESSAGE', message);
        
        let streamingAnswer = '';
        
        await askQuestionStream(
          question,
          state.currentConversation?.conversation_id,
          (chunk, fullAnswer) => {
            streamingAnswer = fullAnswer;
            // 更新最后一条消息的答案
            const messages = [...state.chatHistory];
            if (messages.length > 0) {
              const lastMessage = messages[messages.length - 1];
              if (lastMessage.question === question) {
                lastMessage.answer = fullAnswer;
                commit('SET_CHAT_HISTORY', messages);
              }
            }
            if (onChunk) onChunk(chunk, fullAnswer);
          },
          (fullAnswer) => {
            // 流式完成，更新消息状态
            const messages = [...state.chatHistory];
            if (messages.length > 0) {
              const lastMessage = messages[messages.length - 1];
              if (lastMessage.question === question) {
                lastMessage.answer = fullAnswer || '抱歉，无法生成有效回答。';
                lastMessage.isStreaming = false;
                commit('SET_CHAT_HISTORY', messages);
              }
            }
            commit('SET_LOADING', false);
          },
          (error) => {
            // 错误处理：更新最后一条消息显示错误
            const messages = [...state.chatHistory];
            if (messages.length > 0) {
              const lastMessage = messages[messages.length - 1];
              if (lastMessage.question === question) {
                lastMessage.answer = `错误：${error.message || '请求失败'}`;
                lastMessage.isStreaming = false;
                commit('SET_CHAT_HISTORY', messages);
              }
            }
            commit('SET_ERROR', error.message || '流式提问失败');
            commit('SET_LOADING', false);
            throw error;
          }
        );
        
        return { answer: streamingAnswer };
      } catch (error) {
        commit('SET_ERROR', error.message || '提问失败');
        commit('SET_LOADING', false);
        throw error;
      }
    },
    
    async fetchChatHistory({ commit, state }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        const history = await getChatHistory(
          state.currentConversation?.conversation_id
        );
        commit('SET_CHAT_HISTORY', history);
        return history;
      } catch (error) {
        commit('SET_ERROR', error.response?.data?.message || '获取聊天历史失败');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },
    
    async switchConversation({ commit, dispatch }, conversation) {
      commit('SET_CURRENT_CONVERSATION', conversation);
      if (conversation) {
        await dispatch('fetchChatHistory');
      } else {
        commit('SET_CHAT_HISTORY', []);
      }
    },
    
    logout({ commit }) {
      commit('SET_USER', null);
      commit('SET_TOKEN', null);
      commit('SET_CHAT_HISTORY', []);
      commit('SET_CONVERSATIONS', []);
      commit('SET_CURRENT_CONVERSATION', null);
    }
  },
  
  getters: {
    isAuthenticated: state => !!state.token,
    currentUser: state => state.user,
    conversations: state => state.conversations,
    currentConversation: state => state.currentConversation,
    chatHistory: state => state.chatHistory,
    isLoading: state => state.loading,
    error: state => state.error
  }
}); 