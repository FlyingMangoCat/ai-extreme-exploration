/**
 * Project Phoenix - 简单助手示例
 *
 * 这是一个简单的AI助手示例，展示如何使用Project Phoenix框架。
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 */

const Assistant = require('../src/core/assistant');
const OpenAIProvider = require('../src/models/openai');

// 创建OpenAI提供者
const openaiProvider = new OpenAIProvider({
  apiKey: process.env.OPENAI_API_KEY || 'your-api-key'
});

// 创建助手
const myAssistant = new Assistant({
  name: 'MyPhoenix',
  description: '我的第一个Phoenix助手',
  model: 'gpt-4',
  instructions: '你是一个友好的AI助手，帮助开发者解决问题。你可以回答问题、提供代码示例、调试问题等。',
  modelProvider: openaiProvider
});

// 主函数
async function main() {
  try {
    // 初始化助手
    console.log('正在初始化助手...');
    await myAssistant.initialize();

    // 发送消息
    console.log('\n发送消息: 你好，请介绍一下你自己。');
    const response = await myAssistant.sendMessage('你好，请介绍一下你自己。', {
      saveToMemory: true
    });
    console.log('助手回复:', response);

    // 获取助手信息
    console.log('\n助手信息:');
    console.log(JSON.stringify(myAssistant.getInfo(), null, 2));

    // 关闭助手
    console.log('\n正在关闭助手...');
    await myAssistant.close();

    console.log('\n示例运行完成！');
  } catch (error) {
    console.error('运行失败:', error);
    process.exit(1);
  }
}

// 运行主函数
main();