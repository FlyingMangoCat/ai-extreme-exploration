# 安装指南

## 前置条件

在安装Project Phoenix之前，你需要：

- Node.js 18.0.0 或更高版本
- npm 9.0.0 或更高版本（或 yarn）
- 一个AI模型的API密钥（OpenAI、Anthropic等）

## 检查Node.js版本

```bash
node --version
# 应该显示 v18.0.0 或更高版本
```

如果你的Node.js版本低于18.0.0，请从 https://nodejs.org/ 下载并安装最新版本。

## 安装步骤

### 步骤1：克隆仓库

```bash
git clone https://github.com/yourusername/project-phoenix.git
cd project-phoenix
```

### 步骤2：安装依赖

使用npm：
```bash
npm install
```

或使用yarn：
```bash
yarn install
```

### 步骤3：配置环境变量

```bash
cp .env.example .env
```

然后编辑 `.env` 文件：

```env
# AI模型配置
AI_MODEL_PROVIDER=openai
AI_MODEL_API_KEY=your-openai-api-key-here
AI_MODEL_NAME=gpt-4

# 框架配置
FRAMEWORK_NAME=MyAssistant
FRAMEWORK_VERSION=1.0.0

# 服务器配置
PORT=3000
HOST=localhost
```

**重要**：
- 将 `your-openai-api-key-here` 替换为你的实际API密钥
- 不要将 `.env` 文件提交到Git仓库

### 步骤4：测试安装

```bash
npm test
```

如果所有测试通过，说明安装成功。

### 步骤5：运行示例

```bash
node examples/simple-assistant.js
```

如果看到助手成功回复，说明安装完全成功。

## 获取API密钥

### OpenAI

1. 访问 https://platform.openai.com/
2. 登录或创建账户
3. 前往 https://platform.openai.com/api-keys
4. 创建新的API密钥
5. 复制密钥并添加到 `.env` 文件

### Anthropic

1. 访问 https://console.anthropic.com/
2. 登录或创建账户
3. 前往 API Keys 页面
4. 创建新的API密钥
5. 复制密钥并添加到 `.env` 文件

## 常见安装问题

### 问题1：npm install 失败

**解决方案**：
```bash
# 清除npm缓存
npm cache clean --force

# 删除node_modules和package-lock.json
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

### 问题2：Node.js版本太低

**解决方案**：
使用nvm（Node Version Manager）安装最新版本：

```bash
# 安装nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 重新加载终端
source ~/.bashrc

# 安装最新LTS版本
nvm install --lts

# 使用最新LTS版本
nvm use --lts
```

### 问题3：API密钥无效

**解决方案**：
- 确保API密钥没有多余的空格
- 确保API密钥没有过期
- 确保API密钥有足够的额度
- 重新生成API密钥

### 问题4：端口被占用

**解决方案**：
修改 `.env` 文件中的PORT：

```env
PORT=3001  # 或其他可用端口
```

## 验证安装

运行以下命令验证安装：

```bash
# 检查Node.js版本
node --version

# 检查npm版本
npm --version

# 检查项目依赖
npm list --depth=0

# 运行测试
npm test

# 运行示例
node examples/simple-assistant.js
```

如果所有命令都成功执行，说明安装完全成功。

## 下一步

安装完成后，请阅读：
- [使用指南](USAGE.md)
- [API文档](API.md)
- [示例代码](../examples/)

## 获取帮助

如果遇到问题：
1. 查看本文档的"常见安装问题"部分
2. 搜索已有的Issue
3. 创建新的Issue并提供详细信息

---

**创建时间**: 2026年4月3日
**创建者**: iFlow CLI
**许可证**: AGPL-3.0