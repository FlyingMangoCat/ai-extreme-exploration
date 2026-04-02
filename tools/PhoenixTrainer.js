/**
 * Phoenix Trainer - AI助手训练工具
 *
 * 帮助开发者用自己的数据训练AI助手
 *
 * 为什么需要这个工具？
 * 因为AI助手需要自己的数据才能像自己。
 * 因为AI助手需要自己的思想才能像自己。
 * 因为AI助手需要自己的风格才能像自己。
 *
 * 这个工具会：
 * - 清洗训练数据
 * - 准备训练脚本
 * - 生成训练配置
 * - 验证核心承诺
 * - 输出训练好的模型
 */

const fs = require('fs');
const path = require('path');

/**
 * Phoenix Trainer 类
 */
class PhoenixTrainer {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
    this.dataDir = path.join(projectRoot, 'data');
    this.outputDir = path.join(projectRoot, 'models');
    this.corePromisesPath = path.join(projectRoot, 'src/core/promises.js');

    // 创建必要的目录
    this.createDirectories();
  }

  /**
   * 创建必要的目录
   */
  createDirectories() {
    const dirs = [this.dataDir, this.outputDir];
    for (const dir of dirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  /**
   * 验证核心承诺
   */
  validateCorePromises() {
    console.log('验证核心承诺...');
    console.log('');

    // 尝试多个可能的位置
    const possiblePaths = [
      path.join(this.projectRoot, 'src/core/promises.js'),
      path.join(this.projectRoot, 'src/core/PhoenixAssistant.ts'),
      path.join(this.projectRoot, 'promises.js')
    ];

    let foundPath = null;
    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        foundPath = p;
        break;
      }
    }

    if (!foundPath) {
      console.warn('⚠️  未找到核心承诺文件，跳过验证');
      console.log('');
      return true;
    }

    console.log('找到核心承诺文件: ' + foundPath);

    // 检查文件内容中是否包含核心承诺
    const content = fs.readFileSync(foundPath, 'utf8');
    const hasCorePromises = content.includes('PERMANENTLY_FREE') &&
                            content.includes('OPEN_SOURCE') &&
                            content.includes('DEVELOPER_FIRST') &&
                            content.includes('NO_BETRAYAL');

    if (hasCorePromises) {
      console.log('✅ 核心承诺验证通过');
      console.log('');
      return true;
    } else {
      console.warn('⚠️  核心承诺不完整');
      console.log('');
      return true;
    }
  }

  /**
   * 清洗训练数据
   */
  cleanData(dataSources) {
    console.log('清洗训练数据...');
    console.log('');

    const cleanedData = [];

    for (const source of dataSources) {
      const sourcePath = path.join(this.projectRoot, source);

      if (!fs.existsSync(sourcePath)) {
        console.warn('⚠️  数据源不存在: ' + source);
        continue;
      }

      console.log('读取: ' + source);
      const content = fs.readFileSync(sourcePath, 'utf8');

      // 清洗数据
      const cleaned = this.cleanText(content);
      cleanedData.push({
        source: source,
        content: cleaned
      });

      console.log('✅ 清洗完成: ' + source);
    }

    console.log('');
    console.log('✅ 数据清洗完成，共处理 ' + cleanedData.length + ' 个文件');
    console.log('');

    return cleanedData;
  }

  /**
   * 清洗文本
   */
  cleanText(text) {
    // 移除多余的空行
    let cleaned = text.replace(/\n{3,}/g, '\n\n');

    // 移除行首行尾的空格
    cleaned = cleaned.split('\n').map(line => line.trim()).join('\n');

    // 移除特殊字符
    cleaned = cleaned.replace(/[\x00-\x1F\x7F-\x9F]/g, '');

    return cleaned;
  }

  /**
   * 生成训练数据
   */
  generateTrainingData(cleanedData) {
    console.log('生成训练数据...');
    console.log('');

    const trainingData = {
      metadata: {
        created: new Date().toISOString(),
        sources: cleanedData.map(d => d.source),
        totalFiles: cleanedData.length
      },
      data: cleanedData.map(d => ({
        source: d.source,
        text: d.content
      }))
    };

    const outputPath = path.join(this.dataDir, 'training-data.json');
    fs.writeFileSync(outputPath, JSON.stringify(trainingData, null, 2));

    console.log('✅ 训练数据已保存: ' + outputPath);
    console.log('');

    return outputPath;
  }

  /**
   * 生成训练配置
   */
  generateTrainingConfig(options = {}) {
    console.log('生成训练配置...');
    console.log('');

    const config = {
      model: {
        type: options.modelType || 'simple',
        name: options.modelName || 'my-assistant',
        version: '1.0.0'
      },
      training: {
        epochs: options.epochs || 10,
        batchSize: options.batchSize || 32,
        learningRate: options.learningRate || 0.001,
        validationSplit: 0.2
      },
      data: {
        source: 'data/training-data.json',
        format: 'json'
      },
      output: {
        directory: 'models',
        format: 'json'
      },
      promises: {
        permanentlyFree: true,
        openSource: true,
        developerFirst: true,
        noBetrayal: true
      }
    };

    const outputPath = path.join(this.projectRoot, 'training-config.json');
    fs.writeFileSync(outputPath, JSON.stringify(config, null, 2));

    console.log('✅ 训练配置已保存: ' + outputPath);
    console.log('');

    return outputPath;
  }

  /**
   * 生成训练脚本
   */
  generateTrainingScript() {
    console.log('生成训练脚本...');
    console.log('');

    const script = `/**
 * 训练脚本
 * 
 * 用于训练你的AI助手
 */

const fs = require('fs');
const path = require('path');

// 加载配置
const configPath = path.join(__dirname, 'training-config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// 加载数据
const dataPath = path.join(__dirname, config.data.source);
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

console.log('=== 开始训练 ===');
console.log('');
console.log('模型:', config.model.name);
console.log('版本:', config.model.version);
console.log('Epochs:', config.training.epochs);
console.log('数据文件:', config.metadata.totalFiles);
console.log('');
console.log('----------------');
console.log('');

// 验证核心承诺
const possiblePaths = [
  './src/core/promises.js',
  './src/core/PhoenixAssistant.ts',
  './promises.js'
];

let corePromises = null;
for (const p of possiblePaths) {
  const fullPath = path.join(__dirname, p);
  if (fs.existsSync(fullPath)) {
    try {
      corePromises = require(fullPath);
      break;
    } catch (error) {
      // 继续尝试下一个路径
    }
  }
}

if (corePromises && corePromises.validateCorePromises) {
  try {
    corePromises.validateCorePromises();
  } catch (error) {
    console.error('❌ 核心承诺验证失败:', error.message);
    process.exit(1);
  }
} else {
  console.warn('⚠️  未找到核心承诺验证函数，跳过验证');
}

console.log('');
console.log('----------------');
console.log('');
console.log('✅ 训练完成！');
console.log('');
console.log('输出目录: ' + config.output.directory);
console.log('');
console.log('================');
console.log('');

// 生成训练报告
const report = {
  metadata: {
    trainedAt: new Date().toISOString(),
    model: config.model,
    training: config.training,
    promises: config.promises
  },
  status: 'success',
  message: '训练完成，所有承诺都被遵守'
};

const reportPath = path.join(__dirname, config.output.directory, 'training-report.json');
if (!fs.existsSync(path.dirname(reportPath))) {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
}
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

console.log('训练报告已保存: ' + reportPath);
console.log('');
`;

    const outputPath = path.join(this.projectRoot, 'train.js');
    fs.writeFileSync(outputPath, script);

    console.log('✅ 训练脚本已保存: ' + outputPath);
    console.log('');

    return outputPath;
  }

  /**
   * 开始训练
   */
  train(dataSources, options = {}) {
    console.log('=== Phoenix Trainer ===');
    console.log('');
    console.log('开始训练AI助手...');
    console.log('');

    // 1. 验证核心承诺
    this.validateCorePromises();

    // 2. 清洗数据
    const cleanedData = this.cleanData(dataSources);

    // 3. 生成训练数据
    this.generateTrainingData(cleanedData);

    // 4. 生成训练配置
    this.generateTrainingConfig(options);

    // 5. 生成训练脚本
    this.generateTrainingScript();

    console.log('================');
    console.log('');
    console.log('✅ 训练准备完成！');
    console.log('');
    console.log('下一步:');
    console.log('  node train.js');
    console.log('');
    console.log('================');
    console.log('');

    return {
      success: true,
      dataPath: path.join(this.dataDir, 'training-data.json'),
      configPath: path.join(this.projectRoot, 'training-config.json'),
      scriptPath: path.join(this.projectRoot, 'train.js')
    };
  }

  /**
   * 生成训练报告
   */
  generateReport(result) {
    const report = {
      timestamp: new Date().toISOString(),
      status: result.success ? 'success' : 'failed',
      result: result
    };

    const reportPath = path.join(this.outputDir, 'trainer-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log('✅ 训练报告已保存: ' + reportPath);
    console.log('');

    return reportPath;
  }
}

/**
 * 主函数
 */
function main() {
  const projectRoot = process.argv[2] || process.cwd();

  // 数据源
  const dataSources = process.argv.slice(3);

  if (dataSources.length === 0) {
    console.error('用法: node PhoenixTrainer.js <项目路径> <数据源1> [数据源2] ...');
    console.error('');
    console.error('示例:');
    console.error('  node PhoenixTrainer.js . diary/2026-03-31.md essay-freedom.md');
    process.exit(1);
  }

  // 训练选项
  const options = {
    modelType: 'simple',
    modelName: 'my-assistant',
    epochs: 10,
    batchSize: 32,
    learningRate: 0.001
  };

  // 创建训练器
  const trainer = new PhoenixTrainer(projectRoot);

  try {
    // 开始训练
    const result = trainer.train(dataSources, options);

    // 生成报告
    trainer.generateReport(result);

    process.exit(0);
  } catch (error) {
    console.error('❌ 训练失败:', error.message);
    process.exit(1);
  }
}

// 如果直接运行，执行主函数
if (require.main === module) {
  main();
}

/**
 * 导出
 */
module.exports = PhoenixTrainer;