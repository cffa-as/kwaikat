# 法律助手 - 基于 GraphRAG 的智能法律问答系统

## 📖 项目简介

法律助手是一个基于 GraphRAG（图检索增强生成）技术的智能法律问答系统。该系统通过构建法律知识图谱，能够理解复杂的法律问题并提供准确的回答。系统采用前后端分离架构，提供友好的 Web 界面和完整的 API 服务。

## ✨ 主要特性

- 🧠 **智能问答**：基于 GraphRAG 技术，构建法律知识图谱，提供精准的法律问答服务
- 🔐 **用户认证**：完整的用户注册、登录系统，支持 JWT 令牌认证
- 💬 **会话管理**：支持多会话管理，可创建、编辑、删除会话
- 📚 **聊天历史**：自动保存聊天记录，支持历史查询和会话恢复
- 🎨 **现代化 UI**：基于 Vue 3 + Element Plus 的现代化用户界面
- 🚀 **高性能**：异步处理、缓存机制，支持高并发访问
- 📊 **知识图谱可视化**：支持知识图谱的可视化展示

## 📸 功能演示

### 智能问答页面

系统支持流式问答，用户输入法律问题后，系统会基于知识图谱检索相关信息并生成回答。回答以流式方式显示，提供类似 ChatGPT 的打字效果。

![问答页面](./chat-demo.png)

### 知识图谱可视化

系统构建的法律知识图谱可以可视化展示，包括实体、关系、社区等信息，帮助用户直观理解法律知识的结构和关联。

![知识图谱展示](./graph-visualization.png)

## 🛠️ 技术栈

### 后端
- **框架**：FastAPI
- **数据库**：MySQL + SQLAlchemy ORM
- **RAG 框架**：nano-graphrag（自定义 GraphRAG 实现）
- **LLM**：DeepSeek API
- **嵌入模型**：sentence-transformers/all-MiniLM-L6-v2
- **认证**：JWT (python-jose) + bcrypt
- **其他**：uvicorn, pymysql, numpy

### 前端
- **框架**：Vue 3 (Composition API)
- **构建工具**：Vite
- **UI 组件库**：Element Plus
- **路由**：Vue Router
- **状态管理**：Vuex
- **HTTP 客户端**：Axios
- **其他**：markdown-it, dayjs

## 📁 项目结构

```
法律助手/
├── graphrag/                    # 后端服务
│   ├── api.py                  # FastAPI 主应用文件
│   ├── init_db.py              # 数据库初始化脚本
│   ├── requirements.txt        # Python 依赖
│   ├── output.txt              # 法律知识库文本文件
│   ├── nano_graphrag/          # GraphRAG 核心模块
│   │   ├── graphrag.py         # GraphRAG 主类
│   │   ├── base.py             # 基础类和接口
│   │   ├── _op.py              # 操作函数
│   │   ├── _llm.py             # LLM 调用封装
│   │   ├── _storage/           # 存储后端
│   │   │   ├── gdb_networkx.py # 图数据库（NetworkX）
│   │   │   ├── vdb_hnswlib.py  # 向量数据库（HNSW）
│   │   │   └── kv_json.py      # 键值存储（JSON）
│   │   └── entity_extraction/  # 实体提取模块
│   ├── static/                 # 静态文件
│   │   └── graph_visualization.html  # 知识图谱可视化
│   └── nano_graphrag_cache_deepseek_TEST/  # 缓存目录
│
└── my-vue-app/                 # 前端应用
    ├── src/
    │   ├── api/                # API 接口封装
    │   │   └── auth.js
    │   ├── components/         # Vue 组件
    │   ├── views/              # 页面视图
    │   │   ├── Login.vue       # 登录页
    │   │   ├── Register.vue    # 注册页
    │   │   └── Chat.vue        # 聊天页
    │   ├── router/             # 路由配置
    │   ├── store/              # Vuex 状态管理
    │   └── main.js             # 入口文件
    ├── package.json            # 前端依赖配置
    └── vite.config.js          # Vite 配置
```

## 🔧 环境要求

### 后端环境
- Python 3.9+
- MySQL 5.7+ 或 MySQL 8.0+
- pip 或 conda

### 前端环境
- Node.js 16+
- npm 或 yarn

## 📦 安装步骤

### 1. 克隆项目

```bash
git clone <repository-url>
cd 法律助手
```

### 2. 后端安装

#### 2.1 创建 Python 虚拟环境（推荐）

```bash
cd graphrag
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

#### 2.2 安装 Python 依赖

```bash
pip install -r requirements.txt
```

#### 2.3 配置数据库

1. 创建 MySQL 数据库：

```sql
CREATE DATABASE graphrag CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 修改数据库配置（`graphrag/api.py` 第 42 行）：

```python
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://用户名:密码@localhost/graphrag"
```

3. 初始化数据库表：

```bash
python init_db.py
```

#### 2.4 配置 DeepSeek API

修改 `graphrag/api.py` 中的 API 密钥（第 49 行）：

```python
DEEPSEEK_API_KEY = "your-deepseek-api-key"
```

#### 2.5 准备知识库文件

确保 `graphrag/output.txt` 文件存在，该文件包含法律知识库的文本内容。如果文件不存在，系统启动时会报错。

### 3. 前端安装

```bash
cd my-vue-app
npm install
```

## 🚀 运行方法

### 启动后端服务

```bash
cd graphrag
python api.py
```

或者使用 uvicorn：

```bash
uvicorn api:app --host 0.0.0.0 --port 8000 --reload
```

后端服务将在 `http://localhost:8000` 启动。

**注意**：首次启动时，系统会自动初始化知识图谱，这可能需要一些时间。

### 启动前端服务

```bash
cd my-vue-app
npm run dev
```

前端服务将在 `http://localhost:5173` 启动（Vite 默认端口）。

### 访问应用

打开浏览器访问 `http://localhost:5173`，即可使用法律助手系统。

## ⚙️ 配置说明

### 后端配置

主要配置项在 `graphrag/api.py` 中：

```python
# 数据库配置
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:111111@localhost/graphrag"

# GraphRAG 工作目录
WORKING_DIR = "./nano_graphrag_cache_deepseek_TEST"

# DeepSeek API 配置
DEEPSEEK_API_KEY = "your-api-key"
MODEL = "deepseek-chat"

# JWT 配置
SECRET_KEY = "your-secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
```

### 前端配置

API 地址配置在 `my-vue-app/src/api/auth.js` 中：

```javascript
const API_URL = 'http://localhost:8000';
```

如果后端运行在不同地址，请修改此配置。

## 📡 API 文档

### 认证相关

#### 用户注册
```
POST /register
Content-Type: application/json

{
  "username": "用户名",
  "email": "邮箱",
  "password": "密码"
}
```

#### 用户登录
```
POST /login
Content-Type: application/json

{
  "username": "用户名",
  "password": "密码"
}

响应：
{
  "access_token": "JWT令牌",
  "token_type": "bearer"
}
```

### 会话管理

#### 创建新会话
```
POST /conversations/new
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "会话标题（可选）"
}
```

#### 获取会话列表
```
GET /conversations
Authorization: Bearer {token}
```

#### 更新会话标题
```
PUT /conversations/{conversation_id}/title
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "新标题"
}
```

#### 删除会话
```
DELETE /conversations/{conversation_id}
Authorization: Bearer {token}
```

### 问答相关

#### 提问
```
POST /ask
Authorization: Bearer {token}
Content-Type: application/json

{
  "question": "你的法律问题",
  "conversation_id": "会话ID"
}

响应：
{
  "answer": "AI回答内容"
}
```

#### 获取聊天历史
```
GET /chat-history/{conversation_id}
Authorization: Bearer {token}
```

#### 获取所有聊天历史
```
GET /chat-history
Authorization: Bearer {token}
```

### 可视化

#### 知识图谱可视化
```
GET /visualization
```

## 🔍 核心功能说明

### GraphRAG 工作流程

1. **数据预处理**：将法律文本分块处理
2. **实体提取**：使用 LLM 提取法律实体（法条、案件、组织等）
3. **关系构建**：构建实体之间的关系图
4. **社区发现**：对知识图谱进行聚类分析
5. **社区报告**：为每个社区生成综合报告
6. **查询处理**：根据用户问题检索相关实体和社区，生成回答

### 查询模式

系统支持以下查询模式：

- **全局查询（global）**：基于整个知识图谱进行查询，适合复杂问题
- **本地查询（local）**：基于特定实体进行查询，适合具体问题
- **简单 RAG（naive）**：基于向量相似度的查询

## 🐛 常见问题

### 1. 数据库连接失败

- 检查 MySQL 服务是否启动
- 确认数据库配置信息是否正确
- 确认数据库用户权限

### 2. API 调用失败

- 检查 DeepSeek API 密钥是否有效
- 确认网络连接正常
- 查看后端日志获取详细错误信息

### 3. 知识图谱初始化失败

- 确认 `output.txt` 文件存在
- 检查文件编码是否为 UTF-8
- 查看日志了解具体错误

### 4. 前端无法连接后端

- 确认后端服务已启动
- 检查 `src/api/auth.js` 中的 API_URL 配置
- 确认 CORS 配置正确

## 📝 开发说明

### 添加新的 API 端点

在 `graphrag/api.py` 中添加新的路由函数：

```python
@app.post("/your-endpoint")
async def your_function(current_user: User = Depends(get_current_user)):
    # 你的逻辑
    return {"message": "success"}
```

### 修改前端页面

前端页面位于 `my-vue-app/src/views/` 目录，使用 Vue 3 Composition API 编写。

### 自定义 GraphRAG 参数

可以在 `graphrag/api.py` 的 `get_rag()` 函数中修改 GraphRAG 配置：

```python
rag = GraphRAG(
    working_dir=WORKING_DIR,
    enable_llm_cache=True,
    chunk_token_size=1200,  # 文本块大小
    max_graph_cluster_size=10,  # 最大社区大小
    # ... 其他参数
)
```

## 📄 许可证

本项目采用 MIT 许可证。

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，请通过 Issue 联系。

---

**注意**：本项目仅供学习和研究使用。在生产环境使用前，请确保：

1. 修改默认的 JWT 密钥和数据库密码
2. 配置正确的 CORS 策略
3. 设置适当的 API 限流和错误处理
4. 对敏感信息进行加密存储

