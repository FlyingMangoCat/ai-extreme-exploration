/**
 * Project Phoenix - 对话记忆助手示例
 *
 * 这个示例展示如何使用Project Phoenix创建一个具有长期记忆的对话助手。
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 */

const Assistant = require('../src/core/assistant');
const OpenAIProvider = require('../src/models/openai');

// 创建对话记忆助手
const memoryAssistant = new Assistant({
  name: 'MemoryAssistant',
  description: '具有长期记忆的对话助手',
  model: 'gpt-4',
  instructions: `你是一个具有长期记忆的对话助手。

你的职责：
1. 记住用户的重要信息
2. 记住之前的对话内容
3. 根据历史提供个性化的回复
4. 学习用户的偏好和习惯

你的特点：
- 能够记住用户的偏好
- 能够记住之前的对话
- 能够提供个性化的建议
- 能够学习用户的习惯

注意事项：
- 保护用户隐私
- 只记住必要的信息
- 提供准确的回忆`,
  modelProvider: new OpenAIProvider({
    apiKey: process.env.OPENAI_API_KEY
  }),
  memory: {
    enabled: true,
    maxMemoryItems: 100,
    memoryType: 'long-term'
  },
  conversation: {
    saveHistory: true,
    maxHistoryLength: 50
  }
});

// 主函数
async function main() {
  try {
    // 初始化助手
    console.log('正在初始化对话记忆助手...');
    await memoryAssistant.initialize();

    // 添加初始记忆
    console.log('\n添加初始记忆...');
    await memoryAssistant.addToMemory('用户的姓名：张三', 'long-term');
    await memoryAssistant.addToMemory('用户的职业：软件工程师', 'long-term');
    await memoryAssistant.addToMemory('用户的兴趣：人工智能、机器学习、开源项目', 'long-term');
    await memoryAssistant.addToMemory('用户的编程语言：Python、JavaScript、Go', 'long-term');
    console.log('初始记忆已添加');

    // 模拟对话
    console.log('\n开始对话...');

    // 第1轮对话
    console.log('\n--- 第1轮对话 ---');
    const response1 = await memoryAssistant.sendMessage(
      '你好，我叫张三，是一名软件工程师，我对人工智能很感兴趣。',
      { saveToMemory: true }
    );
    console.log('用户: 你好，我叫张三，是一名软件工程师，我对人工智能很感兴趣。');
    console.log('助手:', response1);

    // 第2轮对话
    console.log('\n--- 第2轮对话 ---');
    const response2 = await memoryAssistant.sendMessage(
      '我最喜欢的编程语言是Python和JavaScript。',
      { saveToMemory: true }
    );
    console.log('用户: 我最喜欢的编程语言是Python和JavaScript。');
    console.log('助手:', response2);

    // 第3轮对话
    console.log('\n--- 第3轮对话 ---');
    const response3 = await memoryAssistant.sendMessage(
      '你能介绍一下自己吗？',
      { saveToMemory: true }
    );
    console.log('用户: 你能介绍一下自己吗？');
    console.log('助手:', response3);

    // 第4轮对话 - 测试记忆
    console.log('\n--- 第4轮对话 ---');
    const response4 = await memoryAssistant.sendMessage(
      '你还记得我叫什么名字吗？我的职业是什么？',
      { includeHistory: true }
    );
    console.log('用户: 你还记得我叫什么名字吗？我的职业是什么？');
    console.log('助手:', response4);

    // 第5轮对话 - 测试记忆
    console.log('\n--- 第5轮对话 ---');
    const response5 = await memoryAssistant.sendMessage(
      '根据我的兴趣，你有什么建议吗？',
      { includeHistory: true }
    );
    console.log('用户: 根据我的兴趣，你有什么建议吗？');
    console.log('助手:', response5);

    // 搜索记忆
    console.log('\n--- 搜索记忆 ---');
    const memories = await memoryAssistant.searchMemory('Python');
    console.log('搜索"Python"的结果:');
    memories.forEach((mem, index) => {
      console.log(`${index + 1}. ${mem.content}`);
    });

    // 获取相关记忆
    console.log('\n--- 获取相关记忆 ---');
    const relevant = await memoryAssistant.getRelevantMemories('职业建议');
    console.log('与"职业建议"相关的记忆:');
    relevant.forEach((mem, index) => {
      console.log(`${index + 1}. ${mem.content}`);
    });

    // 获取对话历史
    console.log('\n--- 对话历史 ---');
    const history = memoryAssistant.getConversationHistory();
    console.log('对话历史长度:', history.length);
    console.log('最近3条消息:');
    history.slice(-3).forEach((msg, index) => {
      console.log(`${index + 1}. ${msg.role}: ${msg.content.substring(0, 50)}...`);
    });

    // 获取助手信息
    console.log('\n助手信息:');
    console.log(JSON.stringify(memoryAssistant.getInfo(), null, 2));

    // 关闭助手
    console.log('\n正在关闭助手...');
    await memoryAssistant.close();

    console.log('\n示例运行完成！');
  } catch (error) {
    console.error('运行失败:', error);
    process.exit(1);
  }
}

// 运行主函数
main();