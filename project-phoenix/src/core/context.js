/**
 * Project Phoenix - Context Manager
 *
 * 上下文管理器 - 管理AI助手的上下文
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 */

/**
 * Context类 - 上下文管理器
 *
 * 管理AI助手的上下文，包括准备和管理上下文信息。
 */
class Context {
  /**
   * 创建一个新的Context实例
   * @param {Assistant} assistant - 助手实例
   */
  constructor(assistant) {
    this.assistant = assistant;
    this.maxContextLength = 4000; // 最大上下文长度（字符）
  }

  /**
   * 准备完整上下文
   * @param {Object} options - 选项
   * @param {Array} options.conversation - 对话历史
   * @param {Array} options.memory - 相关记忆
   * @param {Object} options.customContext - 自定义上下文
   * @returns {Promise<Object>} 完整上下文
   */
  async prepareContext(options = {}) {
    const context = {
      conversation: options.conversation || [],
      memory: options.memory || [],
      customContext: options.customContext || {}
    };

    // 优化上下文长度
    return this.optimizeContext(context);
  }

  /**
   * 优化上下文长度
   * @param {Object} context - 上下文
   * @returns {Object} 优化后的上下文
   */
  optimizeContext(context) {
    const optimized = {
      ...context,
      conversation: this.truncateConversation(context.conversation),
      memory: this.truncateMemory(context.memory)
    };

    return optimized;
  }

  /**
   * 截断对话历史
   * @param {Array} conversation - 对话历史
   * @returns {Array} 截断后的对话历史
   */
  truncateConversation(conversation) {
    if (!conversation || conversation.length === 0) {
      return [];
    }

    // 计算对话历史长度
    let totalLength = conversation.reduce((sum, msg) => {
      return sum + JSON.stringify(msg).length;
    }, 0);

    // 如果超过最大长度，截断
    if (totalLength > this.maxContextLength) {
      // 保留最近的对话
      const truncated = [];
      let currentLength = 0;

      for (let i = conversation.length - 1; i >= 0; i--) {
        const msgLength = JSON.stringify(conversation[i]).length;
        if (currentLength + msgLength > this.maxContextLength) {
          break;
        }
        truncated.unshift(conversation[i]);
        currentLength += msgLength;
      }

      return truncated;
    }

    return conversation;
  }

  /**
   * 截断记忆
   * @param {Array} memory - 记忆列表
   * @returns {Array} 截断后的记忆列表
   */
  truncateMemory(memory) {
    if (!memory || memory.length === 0) {
      return [];
    }

    // 限制记忆数量为最多3条
    return memory.slice(0, 3);
  }

  /**
   * 设置最大上下文长度
   * @param {number} length - 最大长度
   */
  setMaxContextLength(length) {
    this.maxContextLength = length;
  }

  /**
   * 获取最大上下文长度
   * @returns {number} 最大长度
   */
  getMaxContextLength() {
    return this.maxContextLength;
  }
}

module.exports = Context;