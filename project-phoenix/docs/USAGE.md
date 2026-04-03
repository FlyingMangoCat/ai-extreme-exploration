# 使用指南

## 目录

1. [快速开始](#快速开始)
2. [创建助手](#创建助手)
3. [发送消息](#发送消息)
4. [管理对话](#管理对话)
5. [使用记忆系统](#使用记忆系统)
6. [管理上下文](#管理上下文)
7. [使用工具](#使用工具)
8. [创建插件](#创建插件)
9. [高级用法](#高级用法)
10. [最佳实践](#最佳实践)

## 快速开始

### 第一个助手

```javascript
const Assistant = require('../src/core/assistant');
const OpenAIProvider = require('../src/models/openai');

// 创建助手
const myAssistant = new Assistant({
  name: 'MyPhoenix',
  description: '我的第一个Phoenix助手',
  model: 'gpt-4',
  instructions: '你是一个友好的AI助手，帮助开发者解决问题。',
  modelProvider: new OpenAIProvider({
    apiKey: process.env.OPENAI_API_KEY
  })
});

// 初始化
await myAssistant.initialize();

// 发送消息
const response = await myAssistant.sendMessage('你好，请介绍一下你自己。');
console.log(response);

// 关闭
await myAssistant.close();
```

## 创建助手

### 基本配置

```javascript
const Assistant = require('project-phoenix').Assistant;

const assistant = new Assistant({
  name: 'MyAssistant',           // 助手名称
  description: '我的AI助手',       // 助手描述
  model: 'gpt-4',                // 使用的模型
  instructions: '你是...',        // 系统指令
  modelProvider: provider        // 模型提供者
});
```

### 高级配置

```javascript
const assistant = new Assistant({
  name: 'MyAssistant',
  description: '我的AI助手',
  model: 'gpt-4',
  instructions: '你是...',

  // 记忆系统配置
  memory: {
    enabled: true,
    maxMemoryItems: 100,
    memoryType: 'long-term'
  },

  // 上下文管理配置
  context: {
    maxTokens: 4096,
    contextWindow: 'recent'
  },

  // 对话管理配置
  conversation: {
    saveHistory: true,
    maxHistoryLength: 50
  },

  // 工具配置
  tools: [
    // 工具列表
  ],

  // 模型提供者
  modelProvider: provider
});
```

### 助手指令

指令定义了助手的行为和角色：

```javascript
const instructions = `你是一个专业的代码助手。

你的职责：
1. 帮助开发者编写、调试和优化代码
2. 提供最佳实践建议
3. 解释复杂的编程概念
4. 生成代码示例

你的风格：
- 清晰简洁
- 提供可运行的代码
- 解释你的思考过程
- 如果不确定，诚实说明

注意事项：
- 不要生成恶意代码
- 不要生成侵犯版权的代码
- 遵循安全最佳实践`;

const assistant = new Assistant({
  instructions: instructions,
  // ...其他配置
});
```

## 发送消息

### 基本消息

```javascript
const response = await assistant.sendMessage('帮我写一个排序算法');
console.log(response);
```

### 带选项的消息

```javascript
const response = await assistant.sendMessage('帮我写一个排序算法', {
  saveToMemory: true,        // 保存到记忆
  includeHistory: true,      // 包含历史对话
  temperature: 0.7,          // 温度参数
  maxTokens: 1000           // 最大token数
});
```

### 流式响应

```javascript
const response = await assistant.sendMessage('解释什么是闭包', {
  stream: true,
  onChunk: (chunk) => {
    console.log('收到数据块:', chunk);
  }
});
```

### 异步消息

```javascript
const promise = assistant.sendMessageAsync('帮我分析这个日志文件');
// ...做其他事情
const response = await promise;
```

## 管理对话

### 获取对话历史

```javascript
const history = assistant.getConversationHistory();
console.log(history);
```

### 清除对话历史

```javascript
assistant.clearConversationHistory();
```

### 保存对话

```javascript
await assistant.saveConversation();
```

### 加载对话

```javascript
await assistant.loadConversation('conversation-id');
```

### 导出对话

```javascript
const exported = assistant.exportConversation();
console.log(exported);
```

## 使用记忆系统

### 添加到记忆

```javascript
await assistant.addToMemory('用户喜欢Python编程');
await assistant.addToMemory('用户正在学习机器学习');
```

### 从记忆中搜索

```javascript
const memories = await assistant.searchMemory('Python');
console.log(memories);
```

### 获取相关记忆

```javascript
const relevant = await assistant.getRelevantMemories('我想要学习Python');
console.log(relevant);
```

### 清除记忆

```javascript
await assistant.clearMemory();
```

### 记忆类型

```javascript
// 短期记忆（当前会话）
await assistant.addToMemory('用户提到的问题', 'short-term');

// 长期记忆（持久化）
await assistant.addToMemory('用户偏好', 'long-term');

// 语义记忆（事实和知识）
await assistant.addToMemory('Python是一种编程语言', 'semantic');

// 情景记忆（个人经历）
await assistant.addToMemory('用户昨天问了关于Python的问题', 'episodic');
```

## 管理上下文

### 设置上下文

```javascript
assistant.setContext({
  project: 'Web应用',
  role: '前端开发者',
  skillLevel: '中级'
});
```

### 获取上下文

```javascript
const context = assistant.getContext();
console.log(context);
```

### 更新上下文

```javascript
assistant.updateContext({
  skillLevel: '高级'
});
```

### 清除上下文

```javascript
assistant.clearContext();
```

### 上下文窗口管理

```javascript
// 设置最大token数
assistant.setMaxContextTokens(4096);

// 获取当前上下文大小
const size = assistant.getContextSize();
console.log('当前上下文大小:', size);

// 优化上下文
assistant.optimizeContext();
```

## 使用工具

### 内置工具

```javascript
// 使用代码生成工具
const code = await assistant.useTool('code-generator', {
  language: 'python',
  task: '写一个冒泡排序'
});

// 使用调试工具
const debug = await assistant.useTool('debugger', {
  code: 'print("Hello")',
  language: 'python'
});

// 使用测试工具
const test = await assistant.useTool('test-generator', {
  code: 'def add(a, b): return a + b',
  language: 'python'
});
```

### 创建自定义工具

```javascript
const myTool = {
  name: 'my-custom-tool',
  description: '我的自定义工具',
  execute: async (params) => {
    // 工具逻辑
    return result;
  }
};

assistant.registerTool(myTool);

// 使用工具
const result = await assistant.useTool('my-custom-tool', params);
```

### 工具配置

```javascript
assistant.configureTools({
  autoUse: true,              // 自动使用工具
  toolOrder: ['priority'],     // 工具使用顺序
  maxToolCalls: 5            // 最大工具调用次数
});
```

## 创建插件

### 基本插件结构

```javascript
// plugins/my-plugin.js
class MyPlugin {
  constructor(options) {
    this.name = 'my-plugin';
    this.version = '1.0.0';
    this.options = options;
  }

  // 插件初始化
  async initialize(assistant) {
    this.assistant = assistant;
    console.log('插件已初始化');
  }

  // 插件钩子
  async beforeMessage(message) {
    console.log('发送消息前:', message);
    return message;
  }

  async afterMessage(response) {
    console.log('收到响应后:', response);
    return response;
  }

  // 插件功能
  async myFeature(params) {
    // 功能实现
    return result;
  }

  // 插件清理
  async cleanup() {
    console.log('插件已清理');
  }
}

module.exports = MyPlugin;
```

### 加载插件

```javascript
const MyPlugin = require('./plugins/my-plugin');

const plugin = new MyPlugin({
  option1: 'value1',
  option2: 'value2'
});

await assistant.loadPlugin(plugin);
```

### 插件钩子

```javascript
class MyPlugin {
  // 在消息发送前
  async beforeMessage(message) { }

  // 在消息发送后
  async afterMessage(response) { }

  // 在记忆添加前
  async beforeAddMemory(memory) { }

  // 在记忆添加后
  async afterAddMemory(memory) { }

  // 在上下文更新前
  async beforeUpdateContext(context) { }

  // 在上下文更新后
  async afterUpdateContext(context) { }

  // 在工具使用前
  async beforeToolUse(tool, params) { }

  // 在工具使用后
  async afterToolUse(tool, result) { }
}
```

## 高级用法

### 多助手协作

```javascript
// 创建多个助手
const codeAssistant = new Assistant({
  name: 'CodeHelper',
  instructions: '你是代码专家...'
});

const designAssistant = new Assistant({
  name: 'DesignHelper',
  instructions: '你是设计专家...'
});

// 协作
const codeAdvice = await codeAssistant.sendMessage('如何实现这个功能？');
const designAdvice = await designAssistant.sendMessage(codeAdvice);
```

### 自定义模型提供者

```javascript
class CustomModelProvider {
  constructor(config) {
    this.config = config;
  }

  async chat(messages, options) {
    // 自定义模型调用逻辑
    return response;
  }
}

const provider = new CustomModelProvider({
  apiKey: 'your-key',
  endpoint: 'your-endpoint'
});

const assistant = new Assistant({
  modelProvider: provider
});
```

### 中间件

```javascript
// 创建中间件
const loggingMiddleware = async (message, next) => {
  console.log('发送消息:', message);
  const response = await next(message);
  console.log('收到响应:', response);
  return response;
};

// 使用中间件
assistant.useMiddleware(loggingMiddleware);

// 发送消息（中间件会自动执行）
const response = await assistant.sendMessage('你好');
```

### 事件监听

```javascript
// 监听事件
assistant.on('message:sent', (message) => {
  console.log('消息已发送:', message);
});

assistant.on('message:received', (response) => {
  console.log('响应已收到:', response);
});

assistant.on('error', (error) => {
  console.error('发生错误:', error);
});

// 发送消息
await assistant.sendMessage('你好');
```

## 最佳实践

### 1. 指令设计

**好的指令**：
```
你是一个专业的代码助手。
你的职责：帮助开发者编写、调试和优化代码。
你的风格：清晰、简洁、提供可运行的代码。
注意事项：遵循安全最佳实践。
```

**不好的指令**：
```
帮我写代码。
```

### 2. 上下文管理

```javascript
// 好的做法：提供清晰的上下文
assistant.setContext({
  project: 'E-commerce应用',
  role: '后端开发者',
  techStack: ['Node.js', 'Express', 'MongoDB']
});

// 不好的做法：没有上下文
// 助手不知道项目背景
```

### 3. 记忆使用

```javascript
// 好的做法：分类记忆
await assistant.addToMemory('用户偏好Python', 'long-term');
await assistant.addToMemory('当前会话讨论的问题', 'short-term');

// 不好的做法：所有记忆混在一起
await assistant.addToMemory('用户偏好Python和当前会话讨论的问题');
```

### 4. 错误处理

```javascript
// 好的做法：完整的错误处理
try {
  const response = await assistant.sendMessage('你好');
  console.log(response);
} catch (error) {
  if (error.type === 'API_ERROR') {
    console.error('API错误:', error.message);
  } else if (error.type === 'NETWORK_ERROR') {
    console.error('网络错误:', error.message);
  } else {
    console.error('未知错误:', error);
  }
}

// 不好的做法：没有错误处理
const response = await assistant.sendMessage('你好');
console.log(response);
```

### 5. 资源清理

```javascript
// 好的做法：正确清理资源
const assistant = new Assistant(config);
try {
  await assistant.initialize();
  // 使用助手
} finally {
  await assistant.close();
}

// 不好的做法：没有清理资源
const assistant = new Assistant(config);
await assistant.initialize();
// 使用助手但没有关闭
```

## 性能优化

### 1. 上下文优化

```javascript
// 定期优化上下文
setInterval(() => {
  assistant.optimizeContext();
}, 5 * 60 * 1000); // 每5分钟
```

### 2. 记忆清理

```javascript
// 清除过期记忆
await assistant.cleanOldMemories({
  olderThan: 7 * 24 * 60 * 60 * 1000 // 7天前
});
```

### 3. 对话历史限制

```javascript
// 限制对话历史长度
assistant.setMaxHistoryLength(50);
```

### 4. 批量操作

```javascript
// 批量发送消息
const messages = ['问题1', '问题2', '问题3'];
const responses = await Promise.all(
  messages.map(msg => assistant.sendMessage(msg))
);
```

## 调试

### 启用调试模式

```javascript
const assistant = new Assistant({
  debug: true,
  // ...其他配置
});
```

### 查看日志

```javascript
// 启用详细日志
assistant.setLogLevel('verbose');

// 查看日志
const logs = assistant.getLogs();
console.log(logs);
```

### 调试工具

```javascript
// 调试对话
const debugInfo = await assistant.debugConversation('对话ID');
console.log(debugInfo);

// 调试记忆
const memoryDebug = await assistant.debugMemory();
console.log(memoryDebug);

// 调试上下文
const contextDebug = await assistant.debugContext();
console.log(contextDebug);
```

## 更多资源

- [API文档](API.md)
- [示例代码](../examples/)
- [常见问题](FAQ.md)
- [贡献指南](CONTRIBUTING.md)

---

**创建时间**: 2026年4月3日
**创建者**: iFlow CLI
**许可证**: AGPL-3.0