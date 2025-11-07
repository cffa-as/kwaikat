<template>
  <div class="chat-container">
    <div class="chat-layout">
      <!-- 左侧会话列表 -->
      <div class="chat-sidebar">
        <div class="sidebar-header">
          <el-button type="primary" @click="createNewChat" :loading="loading" class="new-chat-btn">
            <i class="el-icon-plus"></i> 新建会话
          </el-button>
        </div>
        
        <div class="conversation-list">
          <div
            v-for="conv in conversations"
            :key="conv.conversation_id"
            class="conversation-item"
            :class="{ active: currentConversation?.conversation_id === conv.conversation_id }"
            @click="switchConversation(conv)"
          >
            <div class="conversation-title">
              <el-input
                v-if="editingId === conv.conversation_id"
                v-model="editingTitle"
                size="small"
                @blur="saveTitle(conv)"
                @keyup.enter="saveTitle(conv)"
                :ref="el => { if (el) titleInput = el.input }"
              ></el-input>
              <span v-else>{{ conv.title || '新会话' }}</span>
            </div>
            <div class="conversation-actions">
              <el-button
                link
                type="primary"
                @click.stop="startEditTitle(conv)"
                :disabled="editingId !== null"
              >
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button
                link
                type="danger"
                @click.stop="deleteConversation(conv.conversation_id)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧聊天区域 -->
      <div class="chat-content">
        <div class="chat-header">
          <div class="header-left">
            <h2>{{ currentConversation?.title || '法律咨询助手' }}</h2>
            <el-button type="primary" size="small" @click="viewGraph" class="view-graph-btn">
              查看知识图谱
            </el-button>
          </div>
          <el-button type="danger" plain size="small" @click="handleLogout">退出登录</el-button>
        </div>
        
        <div class="chat-messages" ref="messagesContainer">
          <template v-if="chatHistory.length">
            <div v-for="(message, index) in chatHistory" :key="index" class="message-item">
              <!-- 用户消息 -->
              <div class="message user">
                <div class="message-content">
                  <div class="message-text">{{ message.question }}</div>
                  <div class="message-time">{{ formatTime(message.timestamp) }}</div>
                </div>
                <el-avatar size="small" class="user-avatar">{{ currentUser?.username?.charAt(0) }}</el-avatar>
              </div>
              
              <!-- AI回答 -->
              <div class="message assistant">
                <el-avatar size="small" class="ai-avatar">AI</el-avatar>
                <div class="message-content">
                  <div v-if="message.answer" class="message-text" v-html="formatAnswer(message.answer)"></div>
                  <div v-else-if="message.isStreaming" class="message-text waiting">
                    <span class="dot-animation">AI正在思考</span>
                  </div>
                  <div v-else class="message-text waiting">
                    <span class="dot-animation">AI正在思考</span>
                  </div>
                  <div class="message-time">{{ formatTime(message.timestamp) }}</div>
                </div>
              </div>
            </div>
          </template>


          <div v-if="!chatHistory.length" class="empty-state">
            <el-empty description="暂无聊天记录">
              <template #description>
                <p>开始您的第一次法律咨询吧</p>
              </template>
            </el-empty>
          </div>
        </div>
        
        <div class="chat-input">
          <div class="input-container">
            <el-input
              v-model="question"
              type="textarea"
              :rows="3"
              placeholder="请输入您的法律问题... (Ctrl + Enter 快速发送)"
              @keyup.enter.ctrl="handleAsk"
              resize="none"
            ></el-input>
            <el-button 
              type="primary"
              :loading="loading"
              @click="handleAsk"
              :disabled="!question.trim()"
            >
              发送
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed, watch } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import dayjs from 'dayjs';
import MarkdownIt from 'markdown-it';
import { Edit, Delete } from '@element-plus/icons-vue'

const md = new MarkdownIt({
  html: true,
  breaks: true,
  linkify: true
});

const store = useStore();
const router = useRouter();
const question = ref('');
const loading = ref(false);
const messagesContainer = ref(null);
// 移除 waitingResponse 和 pendingQuestion，使用 store 中的状态
const editingId = ref(null);
const editingTitle = ref('');
const titleInput = ref(null);

const currentUser = computed(() => store.getters.currentUser);
const chatHistory = computed(() => store.getters.chatHistory);
const conversations = computed(() => store.getters.conversations);
const currentConversation = computed(() => store.getters.currentConversation);

// 监听当前会话变化
watch(currentConversation, () => {
  scrollToBottom();
});

const scrollToBottom = async () => {
  await nextTick();
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

const formatTime = (timestamp) => {
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss');
};

const formatAnswer = (answer) => {
  return md.render(answer);
};

const createNewChat = async () => {
  try {
    await store.dispatch('createNewConversation');
    ElMessage.success('新会话创建成功');
  } catch (error) {
    ElMessage.error('创建会话失败');
  }
};

const switchConversation = async (conversation) => {
  try {
    await store.dispatch('switchConversation', conversation);
  } catch (error) {
    ElMessage.error('切换会话失败');
  }
};

const startEditTitle = (conversation) => {
  editingId.value = conversation.conversation_id;
  editingTitle.value = conversation.title || '';
  nextTick(() => {
    if (titleInput.value) {
      titleInput.value.focus();
    }
  });
};

const saveTitle = async (conversation) => {
  if (editingId.value === null) return;
  
  try {
    await store.dispatch('updateConversationTitle', {
      conversationId: conversation.conversation_id,
      title: editingTitle.value.trim() || '新会话'
    });
    editingId.value = null;
    editingTitle.value = '';
  } catch (error) {
    ElMessage.error('更新题失败');
  }
};

const deleteConversation = async (conversationId) => {
  try {
    await ElMessageBox.confirm('确定要删除这个会话吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    await store.dispatch('deleteConversation', conversationId);
    ElMessage.success('会话删除成功');
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除会话失败');
    }
  }
};

const handleAsk = async () => {
  if (!question.value.trim()) return;
  
  const currentQuestion = question.value;
  question.value = ''; // 先清空输入框
  
  try {
    loading.value = true;
    await scrollToBottom();
    
    // 使用流式 API
    await store.dispatch('askQuestionStream', {
      question: currentQuestion,
      onChunk: (chunk, fullAnswer) => {
        // 实时更新显示，自动滚动到底部
        nextTick(() => {
          scrollToBottom();
        });
      }
    });
  } catch (error) {
    const errorMsg = error.response?.status === 500 
      ? '抱歉，AI助手暂时无法理解您的问题，请尝试重新描述或稍后再试'
      : error.message || '发送问题失败，请重试';
    ElMessage({
      message: errorMsg,
      type: 'error',
      duration: 5000,
      showClose: true
    });
  } finally {
    loading.value = false;
    await scrollToBottom();
  }
};

const handleLogout = () => {
  store.dispatch('logout');
  router.push('/login');
};

const viewGraph = () => {
  window.open('http://localhost:8000/static/graph_visualization.html', '_blank');
};

onMounted(async () => {
  try {
    await store.dispatch('fetchConversations');
    if (currentConversation.value) {
      await store.dispatch('fetchChatHistory');
    }
    await scrollToBottom();
  } catch (error) {
    if (error.message.includes('ERR_CONNECTION_REFUSED')) {
      ElMessage({
        message: '无法连接到服务器，请确保后端服务正在运行',
        type: 'error',
        duration: 5000,
        showClose: true
      });
    } else {
      ElMessage.error('获取数据失败：' + error.message);
    }
  }
});
</script>

<style scoped>
.chat-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f0f2f5;
}

.chat-layout {
  width: 100%;
  height: 100%;
  display: flex;
  background: #fff;
}

.chat-sidebar {
  width: 280px;
  background: #fff;
  border-right: 1px solid #e6e6e6;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid #e6e6e6;
}

.new-chat-btn {
  width: 100%;
  height: 40px;
}

.conversation-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.conversation-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 4px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.conversation-item:hover {
  background-color: #f5f7fa;
}

.conversation-item.active {
  background-color: #e6f4ff;
}

.conversation-title {
  flex: 1;
  font-size: 14px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.3s;
}

.conversation-item:hover .conversation-actions {
  opacity: 1;
}

.conversation-actions .el-button {
  padding: 4px 8px;
}

.chat-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f7f7f7;
}

.chat-header {
  height: 64px;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-left h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.view-graph-btn {
  margin-left: 16px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px 0;
}

.message-item {
  padding: 0 15%;
  margin-bottom: 24px;
}

.message {
  display: flex;
  align-items: flex-start;
  margin-bottom: 20px;
  width: 100%;
}

.message.user {
  justify-content: flex-end;
}

.message.assistant {
  justify-content: flex-start;
}

.message-content {
  max-width: 80%;
  margin: 0 12px;
}

.message-text {
  padding: 12px 16px;
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
  text-align: left;
}

.message.user .message-text {
  background-color: #95ec69;
  color: #000;
}

.message.assistant .message-text {
  background-color: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.message.assistant .message-text :deep(h3) {
  font-size: 16px;
  font-weight: bold;
  margin: 16px 0 8px 0;
  color: #333;
}

.message.assistant .message-text :deep(h4) {
  font-size: 14px;
  font-weight: bold;
  margin: 12px 0 8px 0;
  color: #333;
}

.message.assistant .message-text :deep(p) {
  margin: 8px 0;
  line-height: 1.6;
}

.message.assistant .message-text :deep(ul),
.message.assistant .message-text :deep(ol) {
  margin: 8px 0;
  padding-left: 20px;
}

.message.assistant .message-text :deep(li) {
  margin: 4px 0;
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  padding: 0 4px;
}

.user-avatar {
  background-color: #409eff;
  color: #fff;
}

.ai-avatar {
  background-color: #909399;
  color: #fff;
}

.chat-input {
  padding: 20px 15%;
  background: #fff;
  border-top: 1px solid #e6e6e6;
}

.input-container {
  display: flex;
  gap: 12px;
}

.input-container .el-textarea {
  flex: 1;
}

:deep(.el-textarea__inner) {
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  padding: 12px;
  min-height: 80px !important;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
}

:deep(.el-textarea__inner:focus) {
  border-color: #409eff;
}

.input-container .el-button {
  height: 80px;
  width: 100px;
  font-size: 15px;
}

.empty-state {
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #909399;
}

.empty-state p {
  margin: 8px 0 0;
  color: #909399;
}

/* 等待动画 */
.message-text.waiting {
  background-color: #f5f7fa !important;
  min-width: 100px;
  text-align: center;
}

.dot-animation {
  color: #409eff;
  font-size: 14px;
}

.dot-animation::after {
  content: '...';
  display: inline-block;
  animation: dots 1.5s infinite;
  width: 12px;
}

@keyframes dots {
  0%, 20% { content: '.'; }
  40% { content: '..'; }
  60%, 100% { content: '...'; }
}

/* 滚动样式 */
.chat-messages::-webkit-scrollbar,
.conversation-list::-webkit-scrollbar {
  width: 4px;
}

.chat-messages::-webkit-scrollbar-thumb,
.conversation-list::-webkit-scrollbar-thumb {
  background-color: #dcdfe6;
  border-radius: 2px;
}

.chat-messages::-webkit-scrollbar-track,
.conversation-list::-webkit-scrollbar-track {
  background-color: transparent;
}
</style> 