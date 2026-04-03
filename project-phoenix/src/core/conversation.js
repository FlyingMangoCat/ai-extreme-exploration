/**
 * Project Phoenix - Conversation Manager
 *
 * 对话管理器 - 管理AI助手的对话历史
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 */

/**
 * Conversation类 - 对话管理器
 *
 * 管理AI助手的对话历史，包括消息添加、获取、清除等功能。
 */
class Conversation {
  /**
   * 创建一个新的Conversation实例
   * @param {Assistant} assistant - 助手实例
   */
  constructor(assistant) {
    this.assistant = assistant;
    this.messages = [];
    this.maxHistoryLength = 50; // 最大对话历史长度
  }

  /**
   * 添加消息
   * @param {string} role - 角色 (user/assistant)
   * @param {string} content - 消息内容
   */
  addMessage(role, content) {
    const message = {
      role,
      content,
      timestamp: new Date().toISOString()
    };

    this.messages.push(message);

    // 如果超过最大长度，删除最旧的消息
    if (this.messages.length > this.maxHistoryLength) {
      this.messages.shift();
    }
  }

  /**
   * 获取所有消息
   * @returns {Array} 消息列表
   */
  getMessages() {
    return this.messages;
  }

  /**
   * 获取对话长度
   * @returns {number} 对话长度
   */
  getLength() {
    return this.messages.length;
  }

  /**
   * 清除对话
   */
  clear() {
    this.messages = [];
  }

  /**
   * 保存对话
   * @returns {Promise<void>}
   */
  async save() {
    // 这里可以添加保存到数据库的逻辑
    console.log('[Phoenix] 对话已保存');
  }

  /**
   * 加载对话
   * @returns {Promise<void>}
   */
  async load() {
    // 这里可以添加从数据库加载的逻辑
    console.log('[Phoenix] 对话已加载');
  }
}

module.exports = Conversation;