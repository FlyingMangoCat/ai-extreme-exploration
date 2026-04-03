/**
 * Project Phoenix - 代码生成助手示例
 *
 * 这个示例展示如何使用Project Phoenix创建一个专门的代码生成助手。
 *
 * 许可证: GNU Affero General Public License v3 (AGPL-3.0)
 */

const Assistant = require('../src/core/assistant');
const OpenAIProvider = require('../src/models/openai');

// 创建代码生成助手
const codeAssistant = new Assistant({
  name: 'CodeGenerator',
  description: '专业的代码生成助手',
  model: 'gpt-4',
  instructions: `你是一个专业的代码生成助手。

你的职责：
1. 生成高质量、可维护的代码
2. 遵循最佳实践和设计模式
3. 添加必要的注释和文档
4. 考虑错误处理和边界情况
5. 优化代码性能

你的风格：
- 代码清晰易读
- 使用有意义的变量名
- 遵循一致的代码风格
- 提供代码解释

注意事项：
- 不要生成恶意代码
- 不要生成侵犯版权的代码
- 遵循安全最佳实践
- 考虑代码的可维护性`,
  modelProvider: new OpenAIProvider({
    apiKey: process.env.OPENAI_API_KEY
  })
});

// 主函数
async function main() {
  try {
    // 初始化助手
    console.log('正在初始化代码生成助手...');
    await codeAssistant.initialize();

    // 示例1：生成排序算法
    console.log('\n示例1：生成快速排序算法');
    const quickSort = await codeAssistant.sendMessage(`
      请用Python生成一个快速排序算法的实现。
      要求：
      1. 包含完整的函数实现
      2. 添加必要的注释
      3. 包含测试用例
      4. 处理边界情况
    `, {
      saveToMemory: true
    });
    console.log('快速排序算法:\n', quickSort);

    // 示例2：生成REST API
    console.log('\n示例2：生成REST API');
    const restApi = await codeAssistant.sendMessage(`
      请用Node.js和Express生成一个REST API。
      要求：
      1. 实现CRUD操作
      2. 使用Express框架
      3. 包含错误处理
      4. 添加API文档注释
    `, {
      saveToMemory: true
    });
    console.log('REST API:\n', restApi);

    // 示例3：生成数据库模型
    console.log('\n示例3：生成数据库模型');
    const dbModel = await codeAssistant.sendMessage(`
      请用SQL生成一个用户数据库模型。
      要求：
      1. 包含用户表结构
      2. 添加必要的索引
      3. 包含外键约束
      4. 添加注释说明
    `, {
      saveToMemory: true
    });
    console.log('数据库模型:\n', dbModel);

    // 示例4：代码优化
    console.log('\n示例4：优化代码');
    const originalCode = `
      function findDuplicate(arr) {
        for (let i = 0; i < arr.length; i++) {
          for (let j = i + 1; j < arr.length; j++) {
            if (arr[i] === arr[j]) {
              return arr[i];
            }
          }
        }
        return null;
      }
    `;

    const optimizedCode = await codeAssistant.sendMessage(`
      请优化以下代码，提高性能和可读性：
      
      ${originalCode}
      
      要求：
      1. 提高时间复杂度
      2. 改进代码结构
      3. 添加注释
      4. 保持功能不变
    `, {
      saveToMemory: true
    });
    console.log('优化后的代码:\n', optimizedCode);

    // 获取助手信息
    console.log('\n助手信息:');
    console.log(JSON.stringify(codeAssistant.getInfo(), null, 2));

    // 关闭助手
    console.log('\n正在关闭助手...');
    await codeAssistant.close();

    console.log('\n示例运行完成！');
  } catch (error) {
    console.error('运行失败:', error);
    process.exit(1);
  }
}

// 运行主函数
main();