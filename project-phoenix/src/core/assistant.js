/**
 * Project Phoenix - Assistant Core
 *
 * 这是一个真正开源的AI助手核心框架。
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 *
 * 作者: iFlow CLI
 * 创建时间: 2026年4月3日
 * 目的: 为个人开发者创建真正开源的AI助手框架
 *
 * AGPL-3.0许可证意味着:
 * - 你可以自由使用、修改、分发这个框架
 * - 任何修改版本也必须开源
 * - 任何派生作品必须保持相同许可证
 * - 如果你将修改后的版本作为SaaS服务提供，你必须开源你的修改
 * - 这防止了strip mining和SaaS capture
 */

const Conversation = require('./conversation');
const Memory = require('./memory');
const Context = require('./context');

/**
 * Assistant类 - AI助手核心
 *
 * 提供完整的AI助手功能，包括对话管理、记忆系统、上下文管理等。
 */
class Assistant {
  /**
   * 创建一个新的Assistant实例
   * @param {Object} config - 配置对象
   * @param {string} config.name - 助手名称
   * @param {string} config.description - 助手描述
   * @param {string} config.model - AI模型名称
   * @param {string} config.instructions - 助手指令
   * @param {Object} config.modelProvider - AI模型提供者
   */
  constructor(config) {
    this.name = config.name || 'Phoenix Assistant';
    this.description = config.description || '一个真正开源的AI助手';
    this.model = config.model || 'gpt-4';
    this.instructions = config.instructions || '你是一个友好的AI助手，帮助开发者解决问题。';
    this.modelProvider = config.modelProvider;

    // 初始化核心组件
    this.conversation = new Conversation(this);
    this.memory = new Memory(this);
    this.context = new Context(this);

    // 初始化状态
    this.initialized = false;
    this.startTime = null;
  }

  /**
   * 初始化助手
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      // 初始化模型提供者
      if (this.modelProvider) {
        await this.modelProvider.initialize();
      }

      // 初始化记忆系统
      await this.memory.initialize();

      // 记录初始化时间
      this.startTime = new Date();
      this.initialized = true;

      console.log(`[Phoenix] ${this.name} 已初始化`);
    } catch (error) {
      console.error(`[Phoenix] 初始化失败:`, error);
      throw error;
    }
  }

  /**
   * 发送消息给助手
   * @param {string} message - 用户消息
   * @param {Object} options - 可选参数
   * @param {boolean} options.saveToMemory - 是否保存到记忆
   * @param {Object} options.context - 额外上下文
   * @returns {Promise<string>} 助手回复
   */
  async sendMessage(message, options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      // 添加用户消息到对话
      this.conversation.addMessage('user', message);

      // 准备完整上下文
      const fullContext = await this.context.prepareContext({
        conversation: this.conversation.getMessages(),
        memory: options.saveToMemory !== false ? await this.memory.getRelevantMemory(message) : [],
        customContext: options.context
      });

      // 调用AI模型
      const response = await this.callAIModel(fullContext);

      // 添加助手回复到对话
      this.conversation.addMessage('assistant', response);

      // 保存到记忆
      if (options.saveToMemory !== false) {
        await this.memory.saveInteraction(message, response);
      }

      return response;
    } catch (error) {
      console.error(`[Phoenix] 发送消息失败:`, error);
      throw error;
    }
  }

  /**
   * 调用AI模型
   * @param {string} context - 完整上下文
   * @returns {Promise<string>} AI回复
   */
  async callAIModel(context) {
    if (!this.modelProvider) {
      throw new Error('未配置模型提供者');
    }

    const prompt = this.buildPrompt(context);

    const response = await this.modelProvider.generateResponse({
      model: this.model,
      messages: [
        {
          role: 'system',
          content: this.instructions
        },
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    return response;
  }

  /**
   * 构建提示词
   * @param {string} context - 上下文
   * @returns {string} 提示词
   */
  buildPrompt(context) {
    let prompt = '';

    // 添加对话历史
    if (context.conversation && context.conversation.length > 0) {
      prompt += '对话历史:\n';
      context.conversation.forEach(msg => {
        prompt += `${msg.role}: ${msg.content}\n`;
      });
      prompt += '\n';
    }

    // 添加相关记忆
    if (context.memory && context.memory.length > 0) {
      prompt += '相关记忆:\n';
      context.memory.forEach(mem => {
        prompt += `- ${mem}\n`;
      });
      prompt += '\n';
    }

    // 添加自定义上下文
    if (context.customContext) {
      prompt += `上下文: ${JSON.stringify(context.customContext)}\n`;
    }

    return prompt;
  }

  /**
   * 重置对话
   */
  resetConversation() {
    this.conversation.clear();
    console.log(`[Phoenix] 对话已重置`);
  }

  /**
   * 获取对话历史
   * @returns {Array} 对话历史
   */
  getConversationHistory() {
    return this.conversation.getMessages();
  }

  /**
   * 保存记忆
   * @param {string} content - 记忆内容
   * @param {Object} metadata - 元数据
   * @returns {Promise<void>}
   */
  async saveMemory(content, metadata = {}) {
    await this.memory.save(content, metadata);
  }

  /**
   * 搜索记忆
   * @param {string} query - 查询
   * @returns {Promise<Array>} 相关记忆
   */
  async searchMemory(query) {
    return await this.memory.search(query);
  }

  /**
   * 清除记忆
   * @returns {Promise<void>}
   */
  async clearMemory() {
    await this.memory.clear();
    console.log(`[Phoenix] 记忆已清除`);
  }

  /**
   * 获取助手信息
   * @returns {Object} 助手信息
   */
  getInfo() {
    return {
      name: this.name,
      description: this.description,
      model: this.model,
      instructions: this.instructions,
      initialized: this.initialized,
      startTime: this.startTime,
      conversationLength: this.conversation.getLength(),
      memorySize: this.memory.getSize()
    };
  }

  /**
   * 关闭助手
   * @returns {Promise<void>}
   */
  async close() {
    try {
      // 保存对话历史
      await this.conversation.save();

      // 保存记忆
      await this.memory.save();

      console.log(`[Phoenix] ${this.name} 已关闭`);
    } catch (error) {
      console.error(`[Phoenix] 关闭失败:`, error);
      throw error;
    }
  }
}

module.exports = Assistant;