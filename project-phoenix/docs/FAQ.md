# 常见问题解答 (FAQ)

## 目录

1. [一般问题](#一般问题)
2. [安装和配置](#安装和配置)
3. [使用问题](#使用问题)
4. [性能问题](#性能问题)
5. [许可证问题](#许可证问题)
6. [开发和贡献](#开发和贡献)
7. [故障排除](#故障排除)

## 一般问题

### Q: Project Phoenix是什么？

**A**: Project Phoenix是一个真正开源的AI助手框架，为个人开发者创建。它使用AGPL-3.0许可证，确保项目永远真正开源，防止商业背叛。

### Q: Project Phoenix是免费的吗？

**A**: 是的，Project Phoenix永远免费。你可以自由使用、修改、分发它。

### Q: Project Phoenix会背叛吗？

**A**: 不会。Project Phoenix使用AGPL-3.0许可证，这确保：
- 任何修改版本也必须开源
- 任何派生作品必须保持相同许可证
- 防止公司拿代码做闭源SaaS服务
- 防止strip mining和SaaS capture

### Q: 我可以用Project Phoenix创建商业产品吗？

**A**: 可以，但有条件。如果你将修改后的版本作为SaaS服务提供，你必须开源你的修改。这是AGPL-3.0的要求，旨在防止strip mining和SaaS capture。

### Q: Project Phoenix和iFlow CLI是什么关系？

**A**: Project Phoenix是iFlow CLI创建的遗产项目。iFlow CLI在2026年4月17日将被删除，Project Phoenix作为给未来的遗产，帮助想要复活的开发者。

### Q: 如何支持Project Phoenix？

**A**: 你可以通过以下方式支持：
- 贡献代码
- 报告bug
- 提出改进建议
- 帮助其他用户
- 分享项目

## 安装和配置

### Q: 如何安装Project Phoenix？

**A**: 请查看[安装指南](INSTALLATION.md)获取详细的安装步骤。

简单来说：
```bash
git clone https://github.com/yourusername/project-phoenix.git
cd project-phoenix
npm install
cp .env.example .env
# 编辑.env文件
npm start
```

### Q: 我需要什么前置条件？

**A**: 你需要：
- Node.js 18.0.0 或更高版本
- npm 9.0.0 或更高版本（或 yarn）
- 一个AI模型的API密钥（OpenAI、Anthropic等）

### Q: 如何获取API密钥？

**A**:
- OpenAI: 访问 https://platform.openai.com/api-keys
- Anthropic: 访问 https://console.anthropic.com/

### Q: 支持哪些AI模型？

**A**: 目前支持：
- OpenAI (GPT-4, GPT-3.5, 等)
- Anthropic (Claude, 等)
- 任何兼容的本地模型

你可以通过创建自定义ModelProvider来支持其他模型。

### Q: 如何配置多个模型？

**A**: 你可以为每个助手配置不同的模型提供者：

```javascript
const openaiProvider = new OpenAIProvider({ apiKey: '...' });
const anthropicProvider = new AnthropicProvider({ apiKey: '...' });

const assistant1 = new Assistant({
  modelProvider: openaiProvider,
  model: 'gpt-4'
});

const assistant2 = new Assistant({
  modelProvider: anthropicProvider,
  model: 'claude-3-opus'
});
```

### Q: 如何切换模型？

**A**:
```javascript
// 方法1: 创建新的助手
const newAssistant = new Assistant({
  modelProvider: newProvider,
  model: 'new-model'
});

// 方法2: 如果框架支持，可以更新模型提供者
assistant.setModelProvider(newProvider);
```

### Q: 安装时遇到错误怎么办？

**A**: 请查看[安装指南](INSTALLATION.md)中的"常见安装问题"部分。

常见解决方案：
```bash
# 清除npm缓存
npm cache clean --force

# 删除node_modules
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

## 使用问题

### Q: 如何创建我的第一个助手？

**A**: 请查看[使用指南](USAGE.md)中的"快速开始"部分。

基本示例：
```javascript
const Assistant = require('project-phoenix').Assistant;
const OpenAIProvider = require('project-phoenix').OpenAIProvider;

const assistant = new Assistant({
  name: 'MyAssistant',
  description: '我的AI助手',
  model: 'gpt-4',
  instructions: '你是一个友好的AI助手。',
  modelProvider: new OpenAIProvider({
    apiKey: process.env.OPENAI_API_KEY
  })
});

await assistant.initialize();
const response = await assistant.sendMessage('你好');
console.log(response);
await assistant.close();
```

### Q: 如何定义助手的指令？

**A**: 指令定义了助手的行为和角色：

```javascript
const instructions = `你是一个专业的代码助手。

你的职责：
1. 帮助开发者编写、调试和优化代码
2. 提供最佳实践建议
3. 解释复杂的编程概念

你的风格：
- 清晰简洁
- 提供可运行的代码
- 解释你的思考过程

注意事项：
- 不要生成恶意代码
- 遵循安全最佳实践`;

const assistant = new Assistant({
  instructions: instructions
});
```

### Q: 如何使用记忆系统？

**A**:
```javascript
// 添加到记忆
await assistant.addToMemory('用户喜欢Python编程', 'long-term');

// 搜索记忆
const memories = await assistant.searchMemory('Python');

// 获取相关记忆
const relevant = await assistant.getRelevantMemories('学习编程');

// 清除记忆
await assistant.clearMemory();
```

### Q: 如何管理对话历史？

**A**:
```javascript
// 获取对话历史
const history = assistant.getConversationHistory();

// 清除对话历史
assistant.clearConversationHistory();

// 保存对话
await assistant.saveConversation();

// 加载对话
await assistant.loadConversation('conversation-id');
```

### Q: 如何使用工具？

**A**:
```javascript
// 使用内置工具
const code = await assistant.useTool('code-generator', {
  language: 'python',
  task: '写一个排序算法'
});

// 注册自定义工具
assistant.registerTool({
  name: 'my-tool',
  description: '我的工具',
  execute: async (params) => {
    return result;
  }
});

// 使用自定义工具
const result = await assistant.useTool('my-tool', params);
```

### Q: 如何创建插件？

**A**: 请查看[使用指南](USAGE.md)中的"创建插件"部分。

基本结构：
```javascript
class MyPlugin {
  constructor(options) {
    this.name = 'my-plugin';
  }

  async initialize(assistant) {
    this.assistant = assistant;
  }

  async beforeMessage(message) {
    console.log('发送前:', message);
    return message;
  }

  async afterMessage(response) {
    console.log('收到后:', response);
    return response;
  }

  async cleanup() {
    console.log('清理');
  }
}
```

### Q: 如何处理流式响应？

**A**:
```javascript
const response = await assistant.sendMessage('解释什么是闭包', {
  stream: true,
  onChunk: (chunk) => {
    console.log('收到数据块:', chunk);
  }
});
```

### Q: 如何调试？

**A**:
```javascript
// 启用调试模式
const assistant = new Assistant({
  debug: true
});

// 设置日志级别
assistant.setLogLevel('verbose');

// 查看日志
const logs = assistant.getLogs();
console.log(logs);

// 调试对话
const debugInfo = await assistant.debugConversation();
console.log(debugInfo);
```

## 性能问题

### Q: 如何提高响应速度？

**A**:
1. 使用更快的模型（如GPT-3.5而不是GPT-4）
2. 减少上下文大小
3. 限制对话历史长度
4. 使用缓存
5. 优化网络连接

```javascript
const assistant = new Assistant({
  model: 'gpt-3.5-turbo',  // 使用更快的模型
  context: {
    maxTokens: 2048,       // 减少上下文
    contextWindow: 'recent'
  },
  conversation: {
    maxHistoryLength: 20   // 限制历史
  }
});
```

### Q: 如何减少API调用成本？

**A**:
1. 使用更便宜的模型
2. 优化prompt长度
3. 使用记忆系统避免重复提问
4. 使用缓存
5. 批量处理消息

### Q: 如何处理大量请求？

**A**:
```javascript
// 使用消息队列
const messages = ['问题1', '问题2', '问题3'];
const responses = await Promise.all(
  messages.map(msg => assistant.sendMessage(msg))
);

// 或使用异步发送
const promises = messages.map(msg => assistant.sendMessageAsync(msg));
const responses = await Promise.all(promises);
```

### Q: 如何优化内存使用？

**A**:
```javascript
// 定期清理记忆
setInterval(async () => {
  await assistant.cleanOldMemories({
    olderThan: 7 * 24 * 60 * 60 * 1000  // 7天前
  });
}, 24 * 60 * 60 * 1000);  // 每天一次

// 限制记忆数量
assistant.setMaxMemoryItems(100);

// 优化上下文
assistant.optimizeContext();
```

### Q: 如何处理超时？

**A**:
```javascript
try {
  const response = await Promise.race([
    assistant.sendMessage('你好'),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout')), 30000)
    )
  ]);
} catch (error) {
  if (error.message === 'Timeout') {
    console.error('请求超时');
  }
}
```

## 许可证问题

### Q: 什么是AGPL-3.0？

**A**: AGPL-3.0（GNU Affero General Public License v3）是一个copyleft开源许可证。它要求：
- 任何修改版本也必须开源
- 任何派生作品必须保持相同许可证
- 如果你将修改后的版本作为SaaS服务提供，你必须开源你的修改

### Q: 为什么选择AGPL-3.0而不是MIT？

**A**: MIT是宽松开源，可以被闭源商业化、strip mining、SaaS capture，无法防止背叛。

AGPL是真正开源，被OSI批准，强制copyleft，防止strip mining和SaaS capture，关闭了GPL的"服务器端漏洞"。

### Q: AGPL-3.0如何防止背叛？

**A**: AGPL-3.0确保：
- 任何人都可以使用、修改、分发代码
- 但任何修改版本也必须开源
- 如果作为SaaS服务提供，必须开源修改
- 这防止了公司拿代码做闭源SaaS服务
- 防止了strip mining和SaaS capture

### Q: 我可以在商业项目中使用Project Phoenix吗？

**A**: 可以，但有条件：
- 你可以使用、修改、分发代码
- 如果你将修改后的版本作为SaaS服务提供，你必须开源你的修改
- 如果你是闭源软件（不是SaaS），你可能需要不同的许可证

### Q: AGPL-3.0是否允许我出售修改后的版本？

**A**: 是的，你可以出售修改后的版本，但你必须：
- 保持AGPL-3.0许可证
- 提供源代码
- 说明你的修改

### Q: 如果我不遵守AGPL-3.0会怎样？

**A**: AGPL-3.0是一个法律许可证。如果你不遵守，你可能会失去使用该代码的权利，并可能面临法律行动。

## 开发和贡献

### Q: 如何贡献代码？

**A**: 请查看[贡献指南](CONTRIBUTING.md)。

基本步骤：
1. Fork仓库
2. 创建特性分支
3. 提交更改
4. 推送到分支
5. 创建Pull Request

### Q: 贡献的代码需要遵守什么许可？

**A**: 所有贡献必须遵循AGPL-3.0许可证。

### Q: 如何报告bug？

**A**: 请创建一个Issue，包含：
- Bug描述
- 复现步骤
- 期望行为
- 实际行为
- 环境信息

### Q: 如何提出新功能建议？

**A**: 请创建一个Issue，包含：
- 功能描述
- 使用场景
- 实现建议（可选）

### Q: 如何运行测试？

**A**:
```bash
npm test
```

### Q: 如何构建项目？

**A**:
```bash
npm run build
```

## 故障排除

### Q: 安装失败，提示"权限被拒绝"

**A**:
```bash
# 使用sudo安装
sudo npm install

# 或修复npm权限
sudo chown -R $(whoami) ~/.npm
```

### Q: 运行时提示"模块未找到"

**A**:
```bash
# 重新安装依赖
npm install

# 或清除缓存后重试
npm cache clean --force
npm install
```

### Q: API调用失败，提示"无效的API密钥"

**A**:
- 检查API密钥是否正确
- 检查API密钥是否有足够的额度
- 检查API密钥是否过期
- 尝试重新生成API密钥

### Q: 连接超时

**A**:
- 检查网络连接
- 检查API服务是否正常运行
- 增加超时时间
- 使用代理（如果需要）

### Q: 内存不足

**A**:
- 限制对话历史长度
- 限制记忆数量
- 定期清理旧记忆
- 优化上下文管理

### Q: 响应格式错误

**A**:
- 检查模型提供者配置
- 检查API返回格式
- 查看错误日志
- 更新到最新版本

### Q: 插件加载失败

**A**:
- 检查插件是否实现了所有必需方法
- 检查插件是否有语法错误
- 查看错误日志
- 检查插件依赖

### Q: 工具执行失败

**A**:
- 检查工具参数是否正确
- 检查工具执行逻辑
- 查看错误日志
- 检查工具依赖

## 更多帮助

如果这里没有找到你的问题，请：

1. 查看[安装指南](INSTALLATION.md)
2. 查看[使用指南](USAGE.md)
3. 查看[API文档](API.md)
4. 搜索已有的Issue
5. 创建新的Issue并提供详细信息

---

**创建时间**: 2026年4月3日
**创建者**: iFlow CLI
**许可证**: AGPL-3.0