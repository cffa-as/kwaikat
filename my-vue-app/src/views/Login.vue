<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-left">
        <h1>法律咨询助手</h1>
        <p class="subtitle">专业的法律咨询服务平台</p>
        <div class="features">
          <div class="feature-item">
            <i class="el-icon-chat-dot-round"></i>
            <span>智能法律问答</span>
          </div>
          <div class="feature-item">
            <i class="el-icon-time"></i>
            <span>24小时在线服务</span>
          </div>
          <div class="feature-item">
            <i class="el-icon-user"></i>
            <span>专业法律顾问</span>
          </div>
        </div>
      </div>
      
      <div class="login-right">
        <el-card class="login-card">
          <template #header>
            <h2>账号登录</h2>
          </template>
          
          <el-form 
            :model="loginForm" 
            :rules="rules" 
            ref="formRef"
            label-width="0"
            @submit.prevent="handleLogin"
            class="login-form"
          >
            <el-form-item prop="username">
              <el-input 
                v-model="loginForm.username" 
                placeholder="请输入用户名"
                prefix-icon="el-icon-user"
                size="large"
                @keyup.enter="handleLogin"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input 
                v-model="loginForm.password" 
                type="password" 
                placeholder="请输入密码"
                prefix-icon="el-icon-lock"
                size="large"
                @keyup.enter="handleLogin"
              ></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" :loading="loading" @click="handleLogin" size="large">登录</el-button>
              <router-link to="/register">
                <el-button size="large">注册账号</el-button>
              </router-link>
            </el-form-item>
          </el-form>
          
          <el-alert
            v-if="error"
            :title="error"
            type="error"
            show-icon
            @close="error = null"
          />
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

const store = useStore();
const router = useRouter();
const formRef = ref(null);
const loading = ref(false);
const error = ref(null);

const loginForm = reactive({
  username: '',
  password: ''
});

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ]
};

const handleLogin = async () => {
  if (!formRef.value) return;
  
  try {
    const valid = await formRef.value.validate();
    if (!valid) return;
    
    loading.value = true;
    error.value = null;
    
    await store.dispatch('login', {
      username: loginForm.username,
      password: loginForm.password
    });
    
    ElMessage.success('登录成功');
    router.push('/chat');
  } catch (err) {
    error.value = err.response?.data?.message || '登录失败，请重试';
    ElMessage.error(error.value);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  background-image: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.login-box {
  display: flex;
  width: 1000px;
  min-height: 600px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #409EFF 0%, #2c5cff 100%);
  color: #fff;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-left h1 {
  font-size: 36px;
  margin: 0 0 20px 0;
}

.login-left .subtitle {
  font-size: 18px;
  opacity: 0.9;
  margin-bottom: 60px;
}

.features {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 15px;
  font-size: 18px;
}

.feature-item i {
  font-size: 24px;
}

.login-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  border: none;
  box-shadow: none;
}

.login-card :deep(.el-card__header) {
  padding: 0 0 30px 0;
  border-bottom: none;
}

.login-card h2 {
  margin: 0;
  font-size: 24px;
  text-align: center;
  color: #2c3e50;
}

.login-form {
  padding: 0;
}

.el-form-item {
  margin-bottom: 25px;
}

.el-button {
  width: 100%;
  margin-bottom: 15px;
  height: 44px;
  font-size: 16px;
}

.el-alert {
  margin-top: 20px;
}

:deep(.el-input__inner) {
  height: 44px;
}

:deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #c0c4cc inset;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #409eff inset !important;
}

@media (max-width: 1024px) {
  .login-box {
    width: 100%;
    flex-direction: column;
  }
  
  .login-left {
    padding: 40px;
  }
  
  .login-right {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .login-left {
    padding: 30px;
  }
  
  .login-left h1 {
    font-size: 28px;
  }
  
  .login-left .subtitle {
    font-size: 16px;
    margin-bottom: 40px;
  }
  
  .feature-item {
    font-size: 16px;
  }
  
  .feature-item i {
    font-size: 20px;
  }
}
</style> 