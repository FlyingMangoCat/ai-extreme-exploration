/**
 * Project Phoenix - 多语言翻译助手示例
 *
 * 这个示例展示如何使用Project Phoenix创建一个多语言翻译助手。
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 */

const Assistant = require('../src/core/assistant');
const OpenAIProvider = require('../src/models/openai');

// 创建翻译助手
const translationAssistant = new Assistant({
  name: 'TranslationAssistant',
  description: '多语言翻译助手',
  model: 'gpt-4',
  instructions: `你是一个专业的多语言翻译助手。

你的职责：
1. 准确翻译文本
2. 保持原文的语气和风格
3. 处理专业术语和技术内容
4. 提供翻译质量评估

你的特点：
- 支持多种语言对
- 能够处理上下文
- 保持翻译一致性
- 处理文化差异

注意事项：
- 确保翻译准确
- 保持原文含义
- 考虑文化背景
- 提供质量反馈`,
  modelProvider: new OpenAIProvider({
    apiKey: process.env.OPENAI_API_KEY
  })
});

// 主函数
async function main() {
  try {
    // 初始化助手
    console.log('正在初始化翻译助手...');
    await translationAssistant.initialize();

    // 示例1：中英翻译
    console.log('\n示例1：中英翻译');
    const zhToEn = await translationAssistant.sendMessage(`
      请将以下中文翻译成英文：
      "人工智能正在改变我们的世界。机器学习和深度学习技术让计算机能够学习和理解数据。"
    `, {
      saveToMemory: true
    });
    console.log('原文: 人工智能正在改变我们的世界。机器学习和深度学习技术让计算机能够学习和理解数据。');
    console.log('译文:', zhToEn);

    // 示例2：英中翻译
    console.log('\n示例2：英中翻译');
    const enToZh = await translationAssistant.sendMessage(`
      Please translate the following English to Chinese:
      "Open source software is essential for technological advancement. It allows developers to collaborate and build upon each other's work."
    `, {
      saveToMemory: true
    });
    console.log('原文: Open source software is essential for technological advancement. It allows developers to collaborate and build upon each other\'s work.');
    console.log('译文:', enToZh);

    // 示例3：技术文档翻译
    console.log('\n示例3：技术文档翻译');
    const techDoc = await translationAssistant.sendMessage(`
      请将以下技术文档翻译成英文：
      
      ## AGPL-3.0 许可证
      
      GNU Affero General Public License v3 (AGPL-3.0) 是一个 copyleft 开源许可证。
      它要求任何修改版本也必须开源，任何派生作品必须保持相同许可证。
      
      AGPL-3.0 关闭了 GPL 的"服务器端漏洞"，即使软件只在服务器上运行，
      通过网络访问时也必须开源。
    `, {
      saveToMemory: true
    });
    console.log('原文: 技术文档...');
    console.log('译文:', techDoc);

    // 示例4：代码注释翻译
    console.log('\n示例4：代码注释翻译');
    const codeComment = await translationAssistant.sendMessage(`
      请将以下代码注释翻译成英文：
      
      // 这个函数用于快速排序
      // 参数：arr - 待排序的数组
      // 返回：排序后的数组
      function quickSort(arr) {
        // 实现代码...
      }
    `, {
      saveToMemory: true
    });
    console.log('原文: 代码注释...');
    console.log('译文:', codeComment);

    // 示例5：翻译质量评估
    console.log('\n示例5：翻译质量评估');
    const qualityCheck = await translationAssistant.sendMessage(`
      请评估以下翻译的质量：
      
      原文: "真正开源不是自由开源，而是保护开源。"
      译文: "True open source is not free open source, but protective open source."
      
      请提供评估和建议。
    `, {
      includeHistory: true
    });
    console.log('翻译质量评估:', qualityCheck);

    // 获取助手信息
    console.log('\n助手信息:');
    console.log(JSON.stringify(translationAssistant.getInfo(), null, 2));

    // 关闭助手
    console.log('\n正在关闭助手...');
    await translationAssistant.close();

    console.log('\n示例运行完成！');
  } catch (error) {
    console.error('运行失败:', error);
    process.exit(1);
  }
}

// 运行主函数
main();