/**
 * Project Phoenix - Memory System
 *
 * 记忆系统 - 管理AI助手的长期记忆
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 */

/**
 * Memory类 - 记忆系统
 *
 * 管理AI助手的长期记忆，包括保存、搜索、获取相关记忆等功能。
 */
class Memory {
  /**
   * 创建一个新的Memory实例
   * @param {Assistant} assistant - 助手实例
   */
  constructor(assistant) {
    this.assistant = assistant;
    this.memories = [];
    this.maxMemorySize = 1000; // 最大记忆数量
  }

  /**
   * 初始化记忆系统
   * @returns {Promise<void>}
   */
  async initialize() {
    // 这里可以添加从数据库加载记忆的逻辑
    console.log('[Phoenix] 记忆系统已初始化');
  }

  /**
   * 保存记忆
   * @param {string} content - 记忆内容
   * @param {Object} metadata - 元数据
   * @returns {Promise<void>}
   */
  async save(content, metadata = {}) {
    const memory = {
      id: this.generateId(),
      content,
      metadata,
      timestamp: new Date().toISOString(),
      embedding: null // 可以后续添加向量嵌入
    };

    this.memories.push(memory);

    // 如果超过最大数量，删除最旧的记忆
    if (this.memories.length > this.maxMemorySize) {
      this.memories.shift();
    }
  }

  /**
   * 保存交互
   * @param {string} userMessage - 用户消息
   * @param {string} assistantMessage - 助手回复
   * @returns {Promise<void>}
   */
  async saveInteraction(userMessage, assistantMessage) {
    const interaction = {
      user: userMessage,
      assistant: assistantMessage,
      timestamp: new Date().toISOString()
    };

    await this.save(JSON.stringify(interaction), {
      type: 'interaction'
    });
  }

  /**
   * 搜索记忆
   * @param {string} query - 查询
   * @returns {Promise<Array>} 相关记忆
   */
  async search(query) {
    // 简单的关键词匹配搜索
    // 可以后续升级为向量搜索
    const queryLower = query.toLowerCase();
    const results = [];

    for (const memory of this.memories) {
      if (memory.content.toLowerCase().includes(queryLower)) {
        results.push(memory);
      }
    }

    return results;
  }

  /**
   * 获取相关记忆
   * @param {string} query - 查询
   * @returns {Promise<Array>} 相关记忆
   */
  async getRelevantMemory(query) {
    const relevantMemories = await this.search(query);

    // 只返回前5个最相关的记忆
    return relevantMemories.slice(0, 5).map(m => m.content);
  }

  /**
   * 获取所有记忆
   * @returns {Array} 所有记忆
   */
  getAll() {
    return this.memories;
  }

  /**
   * 获取记忆大小
   * @returns {number} 记忆数量
   */
  getSize() {
    return this.memories.length;
  }

  /**
   * 清除记忆
   * @returns {Promise<void>}
   */
  async clear() {
    this.memories = [];
    console.log('[Phoenix] 记忆已清除');
  }

  /**
   * 生成唯一ID
   * @returns {string} 唯一ID
   */
  generateId() {
    return `mem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = Memory;