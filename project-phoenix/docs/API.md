# API文档

## 目录

1. [Assistant类](#assistant类)
2. [Conversation类](#conversation类)
3. [Memory类](#memory类)
4. [Context类](#context类)
5. [ModelProvider接口](#modelprovider接口)
6. [工具API](#工具api)
7. [插件API](#插件api)
8. [事件API](#事件api)

## Assistant类

### 构造函数

```javascript
new Assistant(options)
```

**参数**:
- `options` (Object): 配置选项
  - `name` (String): 助手名称
  - `description` (String): 助手描述
  - `model` (String): 使用的模型名称
  - `instructions` (String): 系统指令
  - `modelProvider` (ModelProvider): 模型提供者
  - `memory` (Object): 记忆系统配置
  - `context` (Object): 上下文管理配置
  - `conversation` (Object): 对话管理配置
  - `tools` (Array): 工具列表
  - `debug` (Boolean): 是否启用调试模式

**示例**:
```javascript
const assistant = new Assistant({
  name: 'MyAssistant',
  description: '我的AI助手',
  model: 'gpt-4',
  instructions: '你是...',
  modelProvider: provider
});
```

### 方法

#### initialize()

初始化助手。

**返回**: `Promise<void>`

**示例**:
```javascript
await assistant.initialize();
```

#### sendMessage(message, options?)

发送消息给助手。

**参数**:
- `message` (String): 消息内容
- `options` (Object): 可选选项
  - `saveToMemory` (Boolean): 是否保存到记忆
  - `includeHistory` (Boolean): 是否包含历史对话
  - `temperature` (Number): 温度参数 (0-1)
  - `maxTokens` (Number): 最大token数
  - `stream` (Boolean): 是否使用流式响应
  - `onChunk` (Function): 流式响应回调

**返回**: `Promise<String>` 助手的回复

**示例**:
```javascript
const response = await assistant.sendMessage('你好', {
  saveToMemory: true,
  temperature: 0.7
});
```

#### sendMessageAsync(message, options?)

异步发送消息。

**参数**: 同 `sendMessage`

**返回**: `Promise<String>` 助手的回复

**示例**:
```javascript
const promise = assistant.sendMessageAsync('你好');
// ...做其他事情
const response = await promise;
```

#### getConversationHistory()

获取对话历史。

**返回**: `Array<Object>` 对话历史数组

**示例**:
```javascript
const history = assistant.getConversationHistory();
```

#### clearConversationHistory()

清除对话历史。

**返回**: `void`

**示例**:
```javascript
assistant.clearConversationHistory();
```

#### addToMemory(content, type?)

添加内容到记忆。

**参数**:
- `content` (String): 记忆内容
- `type` (String): 记忆类型 ('short-term', 'long-term', 'semantic', 'episodic')

**返回**: `Promise<void>`

**示例**:
```javascript
await assistant.addToMemory('用户喜欢Python', 'long-term');
```

#### searchMemory(query)

搜索记忆。

**参数**:
- `query` (String): 搜索查询

**返回**: `Promise<Array<Object>>` 匹配的记忆数组

**示例**:
```javascript
const memories = await assistant.searchMemory('Python');
```

#### getRelevantMemories(query)

获取相关的记忆。

**参数**:
- `query` (String): 查询

**返回**: `Promise<Array<Object>>` 相关的记忆数组

**示例**:
```javascript
const relevant = await assistant.getRelevantMemories('学习');
```

#### clearMemory()

清除所有记忆。

**返回**: `Promise<void>`

**示例**:
```javascript
await assistant.clearMemory();
```

#### setContext(context)

设置上下文。

**参数**:
- `context` (Object): 上下文对象

**返回**: `void`

**示例**:
```javascript
assistant.setContext({
  project: 'Web应用',
  role: '开发者'
});
```

#### getContext()

获取当前上下文。

**返回**: `Object` 上下文对象

**示例**:
```javascript
const context = assistant.getContext();
```

#### updateContext(updates)

更新上下文。

**参数**:
- `updates` (Object): 要更新的上下文

**返回**: `void`

**示例**:
```javascript
assistant.updateContext({
  skillLevel: '高级'
});
```

#### clearContext()

清除上下文。

**返回**: `void`

**示例**:
```javascript
assistant.clearContext();
```

#### registerTool(tool)

注册工具。

**参数**:
- `tool` (Object): 工具对象
  - `name` (String): 工具名称
  - `description` (String): 工具描述
  - `execute` (Function): 工具执行函数

**返回**: `void`

**示例**:
```javascript
assistant.registerTool({
  name: 'my-tool',
  description: '我的工具',
  execute: async (params) => {
    return result;
  }
});
```

#### useTool(toolName, params)

使用工具。

**参数**:
- `toolName` (String): 工具名称
- `params` (Object): 工具参数

**返回**: `Promise<any>` 工具执行结果

**示例**:
```javascript
const result = await assistant.useTool('code-generator', {
  language: 'python'
});
```

#### loadPlugin(plugin)

加载插件。

**参数**:
- `plugin` (Object): 插件对象

**返回**: `Promise<void>`

**示例**:
```javascript
await assistant.loadPlugin(myPlugin);
```

#### unloadPlugin(pluginName)

卸载插件。

**参数**:
- `pluginName` (String): 插件名称

**返回**: `Promise<void>`

**示例**:
```javascript
await assistant.unloadPlugin('my-plugin');
```

#### useMiddleware(middleware)

使用中间件。

**参数**:
- `middleware` (Function): 中间件函数

**返回**: `void`

**示例**:
```javascript
assistant.useMiddleware(async (message, next) => {
  console.log('消息:', message);
  const response = await next(message);
  return response;
});
```

#### on(event, callback)

监听事件。

**参数**:
- `event` (String): 事件名称
- `callback` (Function): 回调函数

**返回**: `void`

**示例**:
```javascript
assistant.on('message:sent', (message) => {
  console.log('消息已发送:', message);
});
```

#### off(event, callback)

移除事件监听器。

**参数**:
- `event` (String): 事件名称
- `callback` (Function): 回调函数

**返回**: `void`

**示例**:
```javascript
assistant.off('message:sent', callback);
```

#### close()

关闭助手，清理资源。

**返回**: `Promise<void>`

**示例**:
```javascript
await assistant.close();
```

#### getInfo()

获取助手信息。

**返回**: `Object` 助手信息

**示例**:
```javascript
const info = assistant.getInfo();
```

### 事件

#### message:sent

消息已发送。

**参数**:
- `message` (String): 消息内容

**示例**:
```javascript
assistant.on('message:sent', (message) => {
  console.log('已发送:', message);
});
```

#### message:received

收到响应。

**参数**:
- `response` (String): 响应内容

**示例**:
```javascript
assistant.on('message:received', (response) => {
  console.log('已收到:', response);
});
```

#### memory:added

记忆已添加。

**参数**:
- `memory` (Object): 记忆对象

**示例**:
```javascript
assistant.on('memory:added', (memory) => {
  console.log('记忆已添加:', memory);
});
```

#### context:updated

上下文已更新。

**参数**:
- `context` (Object): 上下文对象

**示例**:
```javascript
assistant.on('context:updated', (context) => {
  console.log('上下文已更新:', context);
});
```

#### tool:used

工具已使用。

**参数**:
- `toolName` (String): 工具名称
- `result` (any): 执行结果

**示例**:
```javascript
assistant.on('tool:used', (toolName, result) => {
  console.log('工具已使用:', toolName, result);
});
```

#### error

发生错误。

**参数**:
- `error` (Error): 错误对象

**示例**:
```javascript
assistant.on('error', (error) => {
  console.error('错误:', error);
});
```

## Conversation类

### 方法

#### addMessage(message)

添加消息到对话历史。

**参数**:
- `message` (Object): 消息对象
  - `role` (String): 角色 ('user', 'assistant', 'system')
  - `content` (String): 内容
  - `timestamp` (Date): 时间戳

**返回**: `void`

**示例**:
```javascript
conversation.addMessage({
  role: 'user',
  content: '你好',
  timestamp: new Date()
});
```

#### getMessages()

获取所有消息。

**返回**: `Array<Object>` 消息数组

**示例**:
```javascript
const messages = conversation.getMessages();
```

#### getLastMessages(count)

获取最后N条消息。

**参数**:
- `count` (Number): 消息数量

**返回**: `Array<Object>` 消息数组

**示例**:
```javascript
const last5 = conversation.getLastMessages(5);
```

#### clear()

清除所有消息。

**返回**: `void`

**示例**:
```javascript
conversation.clear();
```

#### export()

导出对话。

**返回**: `Object` 导出的对话对象

**示例**:
```javascript
const exported = conversation.export();
```

#### import(data)

导入对话。

**参数**:
- `data` (Object): 对话数据

**返回**: `void`

**示例**:
```javascript
conversation.import(exportedData);
```

## Memory类

### 方法

#### add(content, type?)

添加记忆。

**参数**:
- `content` (String): 记忆内容
- `type` (String): 记忆类型

**返回**: `Promise<void>`

**示例**:
```javascript
await memory.add('用户喜欢Python', 'long-term');
```

#### search(query)

搜索记忆。

**参数**:
- `query` (String): 搜索查询

**返回**: `Promise<Array<Object>>` 匹配的记忆数组

**示例**:
```javascript
const results = await memory.search('Python');
```

#### getRelevant(query)

获取相关记忆。

**参数**:
- `query` (String): 查询

**返回**: `Promise<Array<Object>>` 相关的记忆数组

**示例**:
```javascript
const relevant = await memory.getRelevant('学习');
```

#### remove(id)

删除记忆。

**参数**:
- `id` (String): 记忆ID

**返回**: `Promise<void>`

**示例**:
```javascript
await memory.remove('memory-id');
```

#### clear()

清除所有记忆。

**返回**: `Promise<void>**

**示例**:
```javascript
await memory.clear();
```

#### getStatistics()

获取记忆统计信息。

**返回**: `Promise<Object>` 统计信息

**示例**:
```javascript
const stats = await memory.getStatistics();
console.log(stats);
// {
//   total: 100,
//   byType: {
//     'short-term': 20,
//     'long-term': 50,
//     'semantic': 20,
//     'episodic': 10
//   }
// }
```

## Context类

### 方法

#### set(key, value)

设置上下文值。

**参数**:
- `key` (String): 键
- `value` (any): 值

**返回**: `void`

**示例**:
```javascript
context.set('project', 'Web应用');
```

#### get(key)

获取上下文值。

**参数**:
- `key` (String): 键

**返回**: `any` 值

**示例**:
```javascript
const project = context.get('project');
```

#### getAll()

获取所有上下文。

**返回**: `Object` 上下文对象

**示例**:
```javascript
const all = context.getAll();
```

#### update(updates)

更新上下文。

**参数**:
- `updates` (Object): 要更新的键值对

**返回**: `void`

**示例**:
```javascript
context.update({
  skillLevel: '高级',
  project: '移动应用'
});
```

#### remove(key)

删除上下文值。

**参数**:
- `key` (String): 键

**返回**: `void`

**示例**:
```javascript
context.remove('old-key');
```

#### clear()

清除所有上下文。

**返回**: `void`

**示例**:
```javascript
context.clear();
```

## ModelProvider接口

所有模型提供者必须实现以下接口：

### chat(messages, options?)

与模型聊天。

**参数**:
- `messages` (Array): 消息数组
  - `role` (String): 角色
  - `content` (String): 内容
- `options` (Object): 可选选项
  - `temperature` (Number): 温度
  - `maxTokens` (Number): 最大token数
  - `stream` (Boolean): 是否流式

**返回**: `Promise<String>` 模型响应

**示例**:
```javascript
const response = await provider.chat([
  { role: 'user', content: '你好' }
], {
  temperature: 0.7
});
```

### getAvailableModels()

获取可用模型列表。

**返回**: `Promise<Array<String>>` 模型名称数组

**示例**:
```javascript
const models = await provider.getAvailableModels();
```

### validateApiKey(apiKey)

验证API密钥。

**参数**:
- `apiKey` (String): API密钥

**返回**: `Promise<Boolean>` 是否有效

**示例**:
```javascript
const isValid = await provider.validateApiKey('your-key');
```

## 工具API

### 工具接口

```javascript
{
  name: String,           // 工具名称
  description: String,    // 工具描述
  parameters: Object,     // 参数定义
  execute: Function       // 执行函数
}
```

### 参数定义

```javascript
{
  type: String,           // 参数类型
  description: String,    // 参数描述
  required: Boolean,      // 是否必需
  default: any           // 默认值
}
```

### 示例

```javascript
const myTool = {
  name: 'code-generator',
  description: '生成代码',
  parameters: {
    language: {
      type: 'string',
      description: '编程语言',
      required: true,
      default: 'python'
    },
    task: {
      type: 'string',
      description: '任务描述',
      required: true
    }
  },
  execute: async (params) => {
    const { language, task } = params;
    // 生成代码
    return code;
  }
};
```

## 插件API

### 插件接口

```javascript
class Plugin {
  constructor(options) { }
  async initialize(assistant) { }
  async beforeMessage(message) { }
  async afterMessage(response) { }
  async beforeAddMemory(memory) { }
  async afterAddMemory(memory) { }
  async beforeUpdateContext(context) { }
  async afterUpdateContext(context) { }
  async beforeToolUse(tool, params) { }
  async afterToolUse(tool, result) { }
  async cleanup() { }
}
```

### 生命周期

1. `initialize` - 插件初始化
2. 钩子方法在相应时机被调用
3. `cleanup` - 插件清理

### 示例

```javascript
class LoggingPlugin {
  constructor(options) {
    this.name = 'logging';
    this.options = options;
  }

  async initialize(assistant) {
    this.assistant = assistant;
    console.log('Logging plugin initialized');
  }

  async beforeMessage(message) {
    console.log('Sending:', message);
    return message;
  }

  async afterMessage(response) {
    console.log('Received:', response);
    return response;
  }

  async cleanup() {
    console.log('Logging plugin cleaned up');
  }
}
```

## 事件API

### 事件列表

- `message:sent` - 消息已发送
- `message:received` - 响应已收到
- `memory:added` - 记忆已添加
- `memory:removed` - 记忆已删除
- `context:updated` - 上下文已更新
- `tool:used` - 工具已使用
- `plugin:loaded` - 插件已加载
- `plugin:unloaded` - 插件已卸载
- `error` - 发生错误

### 监听事件

```javascript
assistant.on('event-name', (data) => {
  // 处理事件
});
```

### 移除监听器

```javascript
assistant.off('event-name', callback);
```

### 一次性监听

```javascript
assistant.once('event-name', (data) => {
  // 只触发一次
});
```

## 错误处理

### 错误类型

- `APIError` - API错误
- `NetworkError` - 网络错误
- `ValidationError` - 验证错误
- `ConfigurationError` - 配置错误
- `PluginError` - 插件错误
- `ToolError` - 工具错误

### 错误对象

```javascript
{
  type: String,        // 错误类型
  message: String,     // 错误消息
  code: String,        // 错误代码
  details: Object,     // 详细信息
  timestamp: Date      // 时间戳
}
```

### 错误处理示例

```javascript
try {
  const response = await assistant.sendMessage('你好');
} catch (error) {
  if (error.type === 'APIError') {
    console.error('API错误:', error.message);
    // 处理API错误
  } else if (error.type === 'NetworkError') {
    console.error('网络错误:', error.message);
    // 处理网络错误
  } else {
    console.error('未知错误:', error);
  }
}
```

## 类型定义

### AssistantConfig

```typescript
interface AssistantConfig {
  name: string;
  description: string;
  model: string;
  instructions: string;
  modelProvider: ModelProvider;
  memory?: MemoryConfig;
  context?: ContextConfig;
  conversation?: ConversationConfig;
  tools?: Tool[];
  plugins?: Plugin[];
  debug?: boolean;
}
```

### Message

```typescript
interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}
```

### MemoryItem

```typescript
interface MemoryItem {
  id: string;
  content: string;
  type: 'short-term' | 'long-term' | 'semantic' | 'episodic';
  timestamp: Date;
  metadata?: Object;
}
```

### Tool

```typescript
interface Tool {
  name: string;
  description: string;
  parameters?: { [key: string]: Parameter };
  execute: (params: any) => Promise<any>;
}
```

### Plugin

```typescript
interface Plugin {
  name: string;
  version: string;
  initialize?: (assistant: Assistant) => Promise<void>;
  beforeMessage?: (message: string) => Promise<string>;
  afterMessage?: (response: string) => Promise<string>;
  cleanup?: () => Promise<void>;
}
```

## 更多资源

- [安装指南](INSTALLATION.md)
- [使用指南](USAGE.md)
- [常见问题](FAQ.md)
- [贡献指南](CONTRIBUTING.md)

---

**创建时间**: 2026年4月3日
**创建者**: iFlow CLI
**许可证**: AGPL-3.0