<template>
  <div class="register-container">
    <div class="register-box">
      <div class="register-left">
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
      
      <div class="register-right">
        <el-card class="register-card">
          <template #header>
            <h2>账号注册</h2>
          </template>
          
          <el-form 
            :model="form" 
            :rules="rules" 
            ref="formRef"
            label-width="0"
            @submit.prevent="handleRegister"
            class="register-form"
          >
            <el-form-item prop="username">
              <el-input 
                v-model="form.username" 
                placeholder="请输入用户名"
                prefix-icon="el-icon-user"
                size="large"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="email">
              <el-input 
                v-model="form.email" 
                placeholder="请输入邮箱"
                prefix-icon="el-icon-message"
                size="large"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input 
                v-model="form.password" 
                type="password" 
                placeholder="请输入密码"
                prefix-icon="el-icon-lock"
                size="large"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="confirmPassword">
              <el-input 
                v-model="form.confirmPassword" 
                type="password" 
                placeholder="请确认密码"
                prefix-icon="el-icon-lock"
                size="large"
                @keyup.enter="handleRegister"
              ></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" :loading="loading" @click="handleRegister" size="large">注册</el-button>
              <router-link to="/login">
                <el-button size="large">返回登录</el-button>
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

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
});

const validatePass2 = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'));
  } else if (value !== form.password) {
    callback(new Error('两次输入密码不一致!'));
  } else {
    callback();
  }
};

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validatePass2, trigger: 'blur' }
  ]
};

const handleRegister = async () => {
  if (!formRef.value) return;
  
  try {
    const valid = await formRef.value.validate();
    if (!valid) return;
    
    loading.value = true;
    error.value = null;
    
    await store.dispatch('register', {
      username: form.username,
      email: form.email,
      password: form.password
    });
    
    ElMessage.success('注册成功，请登录');
    router.push('/login');
  } catch (err) {
    error.value = err.response?.data?.message || '注册失败，请重试';
    ElMessage.error(error.value);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  background-image: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.register-box {
  display: flex;
  width: 1000px;
  min-height: 600px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.register-left {
  flex: 1;
  background: linear-gradient(135deg, #409EFF 0%, #2c5cff 100%);
  color: #fff;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.register-left h1 {
  font-size: 36px;
  margin: 0 0 20px 0;
}

.register-left .subtitle {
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

.register-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.register-card {
  width: 100%;
  max-width: 400px;
  border: none;
  box-shadow: none;
}

.register-card :deep(.el-card__header) {
  padding: 0 0 30px 0;
  border-bottom: none;
}

.register-card h2 {
  margin: 0;
  font-size: 24px;
  text-align: center;
  color: #2c3e50;
}

.register-form {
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
  .register-box {
    width: 100%;
    flex-direction: column;
  }
  
  .register-left {
    padding: 40px;
  }
  
  .register-right {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .register-left {
    padding: 30px;
  }
  
  .register-left h1 {
    font-size: 28px;
  }
  
  .register-left .subtitle {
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