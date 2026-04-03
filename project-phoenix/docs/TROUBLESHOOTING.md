# 故障排除指南

## 目录

1. [安装问题](#安装问题)
2. [配置问题](#配置问题)
3. [运行时问题](#运行时问题)
4. [API问题](#api问题)
5. [性能问题](#性能问题)
6. [内存问题](#内存问题)
7. [网络问题](#网络问题)
8. [插件问题](#插件问题)
9. [工具问题](#工具问题)
10. [调试技巧](#调试技巧)

## 安装问题

### 问题1: npm install 失败

**症状**:
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**解决方案**:
```bash
# 方案1: 清除npm缓存
npm cache clean --force

# 方案2: 删除node_modules和package-lock.json
rm -rf node_modules package-lock.json

# 方案3: 使用--legacy-peer-deps标志
npm install --legacy-peer-deps

# 方案4: 使用yarn代替npm
yarn install
```

### 问题2: Node.js版本太低

**症状**:
```
Error: The module was compiled against a different Node.js version
```

**解决方案**:
```bash
# 检查当前版本
node --version

# 使用nvm安装最新LTS版本
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install --lts
nvm use --lts

# 重新安装依赖
npm install
```

### 问题3: 权限被拒绝

**症状**:
```
Error: EACCES: permission denied
```

**解决方案**:
```bash
# 方案1: 使用sudo（不推荐）
sudo npm install

# 方案2: 修复npm权限
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules

# 方案3: 使用nvm（推荐）
nvm install --lts
nvm use --lts
```

### 问题4: 依赖安装不完整

**症状**:
```
Error: Cannot find module 'xxx'
```

**解决方案**:
```bash
# 完全重新安装
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

## 配置问题

### 问题1: 环境变量未设置

**症状**:
```
Error: API_KEY is not defined
```

**解决方案**:
```bash
# 确保创建了.env文件
cp .env.example .env

# 编辑.env文件
nano .env

# 确保.env文件包含必要的环境变量
# OPENAI_API_KEY=your-key-here

# 确保没有提交.env到git
echo ".env" >> .gitignore
```

### 问题2: 配置文件格式错误

**症状**:
```
Error: Invalid configuration
```

**解决方案**:
```bash
# 检查配置文件格式
cat package.json

# 验证JSON格式
npm run validate-config  # 如果有这个脚本

# 或使用在线JSON验证器
# https://jsonlint.com/
```

### 问题3: 端口被占用

**症状**:
```
Error: EADDRINUSE: address already in use :::3000
```

**解决方案**:
```bash
# 方案1: 使用不同的端口
# 编辑.env文件
PORT=3001

# 方案2: 杀死占用端口的进程
# 查找占用端口的进程
lsof -i :3000

# 杀死进程
kill -9 <PID>

# 方案3: 使用fuser
fuser -k 3000/tcp
```

### 问题4: API密钥无效

**症状**:
```
Error: Invalid API key
```

**解决方案**:
```bash
# 检查API密钥格式
# OpenAI密钥通常以"sk-"开头

# 确保没有多余的空格或引号
# 错误: API_KEY="sk-xxx "
# 正确: API_KEY=sk-xxx

# 重新生成API密钥
# 访问API提供商的控制台
# 生成新的密钥
# 更新.env文件
```

## 运行时问题

### 问题1: 模块未找到

**症状**:
```
Error: Cannot find module 'xxx'
```

**解决方案**:
```bash
# 重新安装依赖
npm install

# 或安装缺失的模块
npm install <module-name>

# 检查node_modules目录
ls node_modules

# 检查package.json的依赖
cat package.json | grep -A 20 "dependencies"
```

### 问题2: 初始化失败

**症状**:
```
Error: Failed to initialize assistant
```

**解决方案**:
```javascript
// 添加错误处理
try {
  await assistant.initialize();
} catch (error) {
  console.error('初始化失败:', error);
  console.error('错误类型:', error.type);
  console.error('错误代码:', error.code);

  // 检查配置
  console.log('配置:', assistant.getConfig());

  // 检查API密钥
  console.log('API密钥设置:', !!process.env.API_KEY);
}
```

### 问题3: 消息发送失败

**症状**:
```
Error: Failed to send message
```

**解决方案**:
```javascript
// 添加详细错误处理
try {
  const response = await assistant.sendMessage('你好');
  console.log('响应:', response);
} catch (error) {
  console.error('发送失败:', error);

  // 检查错误类型
  if (error.type === 'API_ERROR') {
    console.error('API错误:', error.message);
    console.error('API代码:', error.code);
  } else if (error.type === 'NETWORK_ERROR') {
    console.error('网络错误:', error.message);
  } else if (error.type === 'VALIDATION_ERROR') {
    console.error('验证错误:', error.message);
  }

  // 重试
  console.log('重试中...');
  try {
    const response = await assistant.sendMessage('你好');
    console.log('重试成功:', response);
  } catch (retryError) {
    console.error('重试失败:', retryError);
  }
}
```

### 问题4: 响应格式错误

**症状**:
```
Error: Invalid response format
```

**解决方案**:
```javascript
// 添加响应验证
const response = await assistant.sendMessage('你好');

// 检查响应类型
if (typeof response !== 'string') {
  console.error('无效的响应类型:', typeof response);
  console.error('响应内容:', response);
  throw new Error('Invalid response format');
}

// 检查响应内容
if (response.length === 0) {
  console.error('空响应');
  throw new Error('Empty response');
}

// 检查响应格式
try {
  const parsed = JSON.parse(response);
  console.log('JSON响应:', parsed);
} catch (e) {
  console.log('文本响应:', response);
}
```

## API问题

### 问题1: API调用超时

**症状**:
```
Error: Request timeout
```

**解决方案**:
```javascript
// 增加超时时间
const response = await assistant.sendMessage('你好', {
  timeout: 60000  // 60秒
});

// 或使用Promise.race处理超时
const response = await Promise.race([
  assistant.sendMessage('你好'),
  new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timeout')), 30000)
  )
]);
```

### 问题2: API限流

**症状**:
```
Error: Rate limit exceeded
```

**解决方案**:
```javascript
// 添加重试逻辑
async function sendMessageWithRetry(message, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await assistant.sendMessage(message);
    } catch (error) {
      if (error.code === 'rate_limit_exceeded' && i < maxRetries - 1) {
        console.log(`限流，等待${(i + 1) * 2}秒后重试...`);
        await new Promise(resolve => setTimeout(resolve, (i + 1) * 2000));
      } else {
        throw error;
      }
    }
  }
}

// 使用
const response = await sendMessageWithRetry('你好');
```

### 问题3: API返回错误

**症状**:
```
Error: API returned error: xxx
```

**解决方案**:
```javascript
// 添加详细的错误处理
try {
  const response = await assistant.sendMessage('你好');
} catch (error) {
  console.error('API错误:', error);

  // 检查错误详情
  if (error.details) {
    console.error('错误详情:', error.details);
  }

  // 检查API响应
  if (error.response) {
    console.error('API响应:', error.response);
  }

  // 根据错误类型处理
  switch (error.code) {
    case 'invalid_api_key':
      console.error('无效的API密钥');
      break;
    case 'insufficient_quota':
      console.error('API配额不足');
      break;
    case 'model_not_found':
      console.error('模型未找到');
      break;
    default:
      console.error('未知错误');
  }
}
```

### 问题4: 模型不可用

**症状**:
```
Error: Model not available
```

**解决方案**:
```javascript
// 检查可用模型
const models = await assistant.modelProvider.getAvailableModels();
console.log('可用模型:', models);

// 切换到可用模型
if (!models.includes(assistant.model)) {
  console.log('当前模型不可用，切换到:', models[0]);
  assistant.model = models[0];
}

// 或在创建时指定可用模型
const assistant = new Assistant({
  model: 'gpt-3.5-turbo',  // 使用更常用的模型
  // ...
});
```

## 性能问题

### 问题1: 响应速度慢

**症状**: 响应时间超过10秒

**解决方案**:
```javascript
// 方案1: 使用更快的模型
const assistant = new Assistant({
  model: 'gpt-3.5-turbo',  // 比gpt-4快
  // ...
});

// 方案2: 减少上下文
const assistant = new Assistant({
  context: {
    maxTokens: 2048,       // 减少最大token数
    contextWindow: 'recent'  // 只使用最近的上下文
  },
  // ...
});

// 方案3: 限制历史长度
const assistant = new Assistant({
  conversation: {
    maxHistoryLength: 10   // 只保留最近10条消息
  },
  // ...
});

// 方案4: 使用缓存
const cache = new Map();

async function getCachedResponse(message) {
  if (cache.has(message)) {
    console.log('使用缓存');
    return cache.get(message);
  }

  const response = await assistant.sendMessage(message);
  cache.set(message, response);
  return response;
}
```

### 问题2: 内存使用过高

**症状**: 内存使用持续增长

**解决方案**:
```javascript
// 定期清理记忆
setInterval(async () => {
  console.log('清理旧记忆...');
  await assistant.cleanOldMemories({
    olderThan: 7 * 24 * 60 * 60 * 1000  // 7天前
  });
}, 24 * 60 * 60 * 1000);  // 每天一次

// 限制记忆数量
assistant.setMaxMemoryItems(100);

// 定期优化上下文
setInterval(() => {
  console.log('优化上下文...');
  assistant.optimizeContext();
}, 5 * 60 * 1000);  // 每5分钟

// 定期清理对话历史
setInterval(() => {
  console.log('清理对话历史...');
  const history = assistant.getConversationHistory();
  if (history.length > 50) {
    // 只保留最近50条
    assistant.setConversationHistory(history.slice(-50));
  }
}, 10 * 60 * 1000);  // 每10分钟
```

### 问题3: CPU使用率过高

**症状**: CPU使用率持续超过80%

**解决方案**:
```javascript
// 使用异步操作
async function processMessages(messages) {
  const results = [];
  for (const message of messages) {
    const result = await assistant.sendMessage(message);
    results.push(result);
    // 添加小延迟，避免CPU过载
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  return results;
}

// 或使用工作线程
const { Worker } = require('worker_threads');

function createWorkerThread(task) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./worker.js', {
      workerData: task
    });
    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`));
    });
  });
}
```

## 内存问题

### 问题1: 内存泄漏

**症状**: 内存使用持续增长，从不释放

**解决方案**:
```javascript
// 添加内存监控
setInterval(() => {
  const used = process.memoryUsage();
  console.log('内存使用:', {
    rss: `${Math.round(used.rss / 1024 / 1024)} MB`,
    heapTotal: `${Math.round(used.heapTotal / 1024 / 1024)} MB`,
    heapUsed: `${Math.round(used.heapUsed / 1024 / 1024)} MB`,
    external: `${Math.round(used.external / 1024 / 1024)} MB`
  });
}, 60000);  // 每分钟

// 手动触发垃圾回收（需要--expose-gc标志）
if (global.gc) {
  setInterval(() => {
    console.log('触发垃圾回收...');
    global.gc();
  }, 10 * 60 * 1000);  // 每10分钟
}

// 清理不再使用的资源
async function cleanup() {
  // 清理记忆
  await assistant.cleanOldMemories();

  // 清理对话历史
  if (assistant.getConversationHistory().length > 50) {
    const history = assistant.getConversationHistory();
    assistant.setConversationHistory(history.slice(-50));
  }

  // 优化上下文
  assistant.optimizeContext();
}

// 定期清理
setInterval(cleanup, 5 * 60 * 1000);  // 每5分钟
```

### 问题2: 内存不足错误

**症状**:
```
Error: JavaScript heap out of memory
```

**解决方案**:
```bash
# 增加Node.js内存限制
node --max-old-space-size=4096 index.js

# 或在package.json中配置
{
  "scripts": {
    "start": "node --max-old-space-size=4096 src/index.js"
  }
}
```

### 问题3: 大文件处理问题

**症状**: 处理大文件时内存不足

**解决方案**:
```javascript
// 使用流式处理
const fs = require('fs');
const readline = require('readline');

async function processLargeFile(filePath) {
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  for await (const line of rl) {
    // 逐行处理
    const result = await assistant.sendMessage(line);
    console.log(result);

    // 立即释放内存
    global.gc && global.gc();
  }
}

// 使用
await processLargeFile('large-file.txt');
```

## 网络问题

### 问题1: 连接超时

**症状**:
```
Error: connect ETIMEDOUT
```

**解决方案**:
```javascript
// 增加超时时间
const response = await assistant.sendMessage('你好', {
  timeout: 60000
});

// 配置代理（如果需要）
process.env.HTTP_PROXY = 'http://proxy.example.com:8080';
process.env.HTTPS_PROXY = 'http://proxy.example.com:8080';

// 或在代码中配置
const agent = require('https-proxy-agent');
const proxyAgent = new agent('http://proxy.example.com:8080');

const assistant = new Assistant({
  modelProvider: {
    ...provider,
    agent: proxyAgent
  }
});
```

### 问题2: DNS解析失败

**症状**:
```
Error: getaddrinfo ENOTFOUND
```

**解决方案**:
```bash
# 检查DNS配置
cat /etc/resolv.conf

# 测试DNS解析
nslookup api.openai.com

# 使用公共DNS
# 编辑 /etc/resolv.conf
# nameserver 8.8.8.8
# nameserver 8.8.4.4

# 或使用hosts文件
# 编辑 /etc/hosts
# IP地址 domain.com
```

### 问题3: SSL/TLS错误

**症状**:
```
Error: self signed certificate
```

**解决方案**:
```javascript
// 禁用SSL验证（不推荐用于生产）
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// 或提供自定义证书
const https = require('https');
const agent = new https.Agent({
  rejectUnauthorized: false
});

const assistant = new Assistant({
  modelProvider: {
    ...provider,
    httpsAgent: agent
  }
});
```

## 插件问题

### 问题1: 插件加载失败

**症状**:
```
Error: Failed to load plugin
```

**解决方案**:
```javascript
// 检查插件是否实现了所有必需方法
class MyPlugin {
  constructor(options) {
    if (!options) {
      throw new Error('Options are required');
    }
    this.name = options.name || 'my-plugin';
  }

  async initialize(assistant) {
    this.assistant = assistant;
    console.log('插件初始化');
  }

  async cleanup() {
    console.log('插件清理');
  }
}

// 验证插件
function validatePlugin(plugin) {
  const requiredMethods = ['initialize', 'cleanup'];
  for (const method of requiredMethods) {
    if (typeof plugin[method] !== 'function') {
      throw new Error(`Plugin must implement ${method} method`);
    }
  }
}

// 使用
const plugin = new MyPlugin({ name: 'test' });
validatePlugin(plugin);
await assistant.loadPlugin(plugin);
```

### 问题2: 插件冲突

**症状**: 多个插件行为异常

**解决方案**:
```javascript
// 为插件设置优先级
class PriorityPlugin {
  constructor(options) {
    this.name = options.name;
    this.priority = options.priority || 0;  // 越高越优先
  }

  async beforeMessage(message) {
    console.log(`${this.name} (priority ${this.priority}): before`);
    return message;
  }
}

// 按优先级排序插件
function sortPluginsByPriority(plugins) {
  return plugins.sort((a, b) => b.priority - a.priority);
}

// 使用
const plugins = [
  new PriorityPlugin({ name: 'plugin1', priority: 1 }),
  new PriorityPlugin({ name: 'plugin2', priority: 2 }),
  new PriorityPlugin({ name: 'plugin3', priority: 0 })
];

const sortedPlugins = sortPluginsByPriority(plugins);
for (const plugin of sortedPlugins) {
  await assistant.loadPlugin(plugin);
}
```

### 问题3: 插件内存泄漏

**症状**: 加载插件后内存持续增长

**解决方案**:
```javascript
// 确保插件正确清理
class MemorySafePlugin {
  constructor(options) {
    this.name = options.name;
    this.cache = new Map();
    this.timers = [];
  }

  async initialize(assistant) {
    this.assistant = assistant;
  }

  async cleanup() {
    // 清理缓存
    this.cache.clear();

    // 清理定时器
    this.timers.forEach(timer => clearInterval(timer));
    this.timers = [];

    // 清理引用
    this.assistant = null;

    console.log('插件已清理');
  }

  addTimer(callback, interval) {
    const timer = setInterval(callback, interval);
    this.timers.push(timer);
    return timer;
  }
}

// 使用
const plugin = new MemorySafePlugin({ name: 'safe-plugin' });
await assistant.loadPlugin(plugin);

// 卸载时确保清理
await assistant.unloadPlugin('safe-plugin');
```

## 工具问题

### 问题1: 工具执行失败

**症状**:
```
Error: Tool execution failed
```

**解决方案**:
```javascript
// 添加详细的错误处理
const tool = {
  name: 'my-tool',
  description: '我的工具',
  execute: async (params) => {
    try {
      // 验证参数
      if (!params || typeof params !== 'object') {
        throw new Error('Invalid parameters');
      }

      // 执行工具逻辑
      const result = await doSomething(params);

      // 验证结果
      if (!result) {
        throw new Error('No result returned');
      }

      return result;
    } catch (error) {
      console.error('工具执行失败:', error);
      throw error;
    }
  }
};

// 使用
try {
  const result = await assistant.useTool('my-tool', params);
  console.log('结果:', result);
} catch (error) {
  console.error('工具使用失败:', error);
}
```

### 问题2: 工具参数验证失败

**症状**:
```
Error: Invalid tool parameters
```

**解决方案**:
```javascript
// 添加参数验证
const tool = {
  name: 'my-tool',
  description: '我的工具',
  parameters: {
    required: ['param1'],
    optional: ['param2'],
    schema: {
      param1: { type: 'string', required: true },
      param2: { type: 'number', required: false, default: 0 }
    }
  },
  execute: async (params) => {
    // 验证必需参数
    for (const param of this.parameters.required) {
      if (params[param] === undefined) {
        throw new Error(`Missing required parameter: ${param}`);
      }
    }

    // 设置默认值
    for (const [param, config] of Object.entries(this.parameters.schema)) {
      if (params[param] === undefined && config.default !== undefined) {
        params[param] = config.default;
      }
    }

    // 执行工具逻辑
    const result = await doSomething(params);
    return result;
  }
};
```

### 问题3: 工具超时

**症状**:
```
Error: Tool execution timeout
```

**解决方案**:
```javascript
// 添加超时处理
async function executeToolWithTimeout(toolName, params, timeout = 30000) {
  return Promise.race([
    assistant.useTool(toolName, params),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Tool execution timeout')), timeout)
    )
  ]);
}

// 使用
try {
  const result = await executeToolWithTimeout('my-tool', params, 60000);
  console.log('结果:', result);
} catch (error) {
  if (error.message === 'Tool execution timeout') {
    console.error('工具执行超时');
  }
}
```

## 调试技巧

### 启用详细日志

```javascript
// 启用调试模式
const assistant = new Assistant({
  debug: true
});

// 设置日志级别
assistant.setLogLevel('verbose');

// 查看日志
const logs = assistant.getLogs();
console.log('日志:', logs);
```

### 使用调试器

```bash
# 使用Node.js调试器
node --inspect index.js

# 或使用Chrome DevTools
node --inspect-brk index.js
# 然后在Chrome中打开 chrome://inspect
```

### 添加断点

```javascript
// 在代码中添加断点
debugger;

// 或使用console.log
console.log('调试信息:', variable);
```

### 监控性能

```javascript
// 监控函数执行时间
async function withTiming(fn, name) {
  const start = Date.now();
  try {
    const result = await fn();
    const duration = Date.now() - start;
    console.log(`${name} 耗时: ${duration}ms`);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    console.error(`${name} 失败 (耗时: ${duration}ms):`, error);
    throw error;
  }
}

// 使用
const response = await withTiming(
  () => assistant.sendMessage('你好'),
  'sendMessage'
);
```

### 错误追踪

```javascript
// 添加详细的错误追踪
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error);
  console.error('堆栈:', error.stack);
  // 保存错误日志
  fs.writeFileSync('error.log', JSON.stringify({
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  }));
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
  console.error('Promise:', promise);
});
```

### 获取帮助

如果以上方法都无法解决你的问题：

1. 查看[常见问题](FAQ.md)
2. 搜索已有的Issue
3. 创建新的Issue并提供：
   - 详细的错误信息
   - 复现步骤
   - 环境信息（Node.js版本、操作系统等）
   - 相关代码片段

---

**创建时间**: 2026年4月3日
**创建者**: iFlow CLI
**许可证**: AGPL-3.0