/**
 * AutoWorkflow - 自动化工作流工具
 *
 * 功能：
 * 1. 整合多个工具，自动执行工作流
 * 2. 配置文件驱动的任务编排
 * 3. 支持并行和串行任务
 * 4. 生成工作流执行报告
 *
 * 用法：
 *   node AutoWorkflow.js --config workflow-config.json
 *   node AutoWorkflow.js --init <工作流名称>
 *   node AutoWorkflow.js --list
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * 加载配置文件
 */
function loadConfig(configPath) {
  const content = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(content);
}

/**
 * 初始化默认配置
 */
function initConfig(workflowName) {
  const config = {
    name: workflowName,
    version: '1.0.0',
    description: `${workflowName} 工作流配置`,
    tasks: [
      {
        id: 'clean-speech',
        name: '清理语音输入',
        type: 'speech-cleaner',
        enabled: true,
        input: 'speech-input.txt',
        output: 'speech-output.txt',
        options: {
          removeFillers: true,
          cleanLinkDuplicates: true,
          removeSentenceDuplicates: true,
          removeParagraphDuplicates: true
        }
      },
      {
        id: 'organize-files',
        name: '整理文件',
        type: 'file-organizer',
        enabled: true,
        input: './',
        options: {
          byType: true,
          byDate: false,
          dryRun: false
        }
      },
      {
        id: 'extract-info',
        name: '提取信息',
        type: 'info-extractor',
        enabled: true,
        input: 'speech-output.txt',
        output: 'info-report.json',
        options: {
          extractURLs: true,
          extractEmails: true,
          extractPhoneNumbers: true,
          extractDates: true,
          generateKeywords: true,
          generateSummary: true
        }
      }
    ],
    workflow: {
      parallel: false,
      retryOnFailure: true,
      maxRetries: 3
    }
  };

  const configPath = `${workflowName}-config.json`;
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  console.log(`已创建配置文件: ${configPath}`);
  return configPath;
}

/**
 * 执行语音清理任务
 */
function executeSpeechCleanerTask(task, workingDir) {
  const SpeechCleaner = require('./SpeechCleaner.js');

  const inputPath = path.resolve(workingDir, task.input);
  const outputPath = path.resolve(workingDir, task.output);

  if (!fs.existsSync(inputPath)) {
    throw new Error(`输入文件不存在: ${inputPath}`);
  }

  const content = fs.readFileSync(inputPath, 'utf-8');
  const cleaned = SpeechCleaner.cleanSpeech(content, task.options);

  fs.writeFileSync(outputPath, cleaned, 'utf-8');

  return {
    success: true,
    inputFile: inputPath,
    outputFile: outputPath,
    originalLength: content.length,
    cleanedLength: cleaned.length,
    reducedBy: ((1 - cleaned.length / content.length) * 100).toFixed(2) + '%'
  };
}

/**
 * 执行文件整理任务
 */
function executeFileOrganizerTask(task, workingDir) {
  const FileOrganizer = require('./FileOrganizer.js');

  const dirPath = path.resolve(workingDir, task.input);

  if (!fs.existsSync(dirPath)) {
    throw new Error(`目录不存在: ${dirPath}`);
  }

  let operations;
  if (task.options.byType) {
    operations = FileOrganizer.organizeByType(dirPath, task.options.dryRun);
  } else if (task.options.byDate) {
    operations = FileOrganizer.organizeByDate(dirPath, task.options.dryRun);
  } else {
    throw new Error('必须指定 byType 或 byDate');
  }

  return {
    success: true,
    directory: dirPath,
    operationType: task.options.byType ? 'by-type' : 'by-date',
    filesMoved: operations.length,
    dryRun: task.options.dryRun
  };
}

/**
 * 执行信息提取任务
 */
function executeInfoExtractorTask(task, workingDir) {
  const InfoExtractor = require('./InfoExtractor.js');

  const inputPath = path.resolve(workingDir, task.input);
  const outputPath = path.resolve(workingDir, task.output);

  if (!fs.existsSync(inputPath)) {
    throw new Error(`输入文件不存在: ${inputPath}`);
  }

  const result = InfoExtractor.extractFromFile(inputPath);

  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf-8');

  return {
    success: true,
    inputFile: inputPath,
    outputFile: outputPath,
    urlsFound: result.keyInfo.urls.length,
    emailsFound: result.keyInfo.emails.length,
    phoneNumbersFound: result.keyInfo.phoneNumbers.length,
    datesFound: result.keyInfo.dates.length,
    keywordsFound: result.keywords.length
  };
}

/**
 * 执行任务
 */
function executeTask(task, workingDir) {
  console.log(`执行任务: ${task.name} (${task.id})`);

  try {
    let result;

    switch (task.type) {
      case 'speech-cleaner':
        result = executeSpeechCleanerTask(task, workingDir);
        break;
      case 'file-organizer':
        result = executeFileOrganizerTask(task, workingDir);
        break;
      case 'info-extractor':
        result = executeInfoExtractorTask(task, workingDir);
        break;
      default:
        throw new Error(`未知任务类型: ${task.type}`);
    }

    console.log(`✅ 任务完成: ${task.name}`);
    return {
      taskId: task.id,
      taskName: task.name,
      success: true,
      result: result
    };
  } catch (error) {
    console.error(`❌ 任务失败: ${task.name}`);
    console.error(`   错误: ${error.message}`);
    return {
      taskId: task.id,
      taskName: task.name,
      success: false,
      error: error.message
    };
  }
}

/**
 * 执行工作流
 */
function executeWorkflow(config, workingDir) {
  console.log('='.repeat(60));
  console.log(`执行工作流: ${config.name}`);
  console.log('='.repeat(60));
  console.log();

  const enabledTasks = config.tasks.filter(task => task.enabled);
  console.log(`找到 ${enabledTasks.length} 个启用任务`);

  const results = [];
  const failures = [];

  if (config.workflow.parallel) {
    // 并行执行
    console.log('并行执行任务...');
    const promises = enabledTasks.map(task => {
      return Promise.resolve().then(() => executeTask(task, workingDir));
    });

    Promise.all(promises).then(allResults => {
      allResults.forEach(result => {
        results.push(result);
        if (!result.success) {
          failures.push(result);
        }
      });
    });
  } else {
    // 串行执行
    console.log('串行执行任务...');
    for (const task of enabledTasks) {
      let result;
      let retries = 0;
      const maxRetries = config.workflow.retryOnFailure ? config.workflow.maxRetries : 0;

      do {
        result = executeTask(task, workingDir);
        if (!result.success && retries < maxRetries) {
          retries++;
          console.log(`   重试 ${retries}/${maxRetries}...`);
        }
      } while (!result.success && retries < maxRetries);

      results.push(result);
      if (!result.success) {
        failures.push(result);
      }

      console.log();
    }
  }

  // 生成报告
  const report = {
    workflowName: config.name,
    workflowVersion: config.version,
    executionTime: new Date().toISOString(),
    totalTasks: enabledTasks.length,
    successfulTasks: results.filter(r => r.success).length,
    failedTasks: failures.length,
    tasks: results,
    workflow: config.workflow
  };

  return report;
}

/**
 * 打印执行报告
 */
function printReport(report) {
  console.log('='.repeat(60));
  console.log('工作流执行报告');
  console.log('='.repeat(60));
  console.log(`工作流名称: ${report.workflowName}`);
  console.log(`执行时间: ${report.executionTime}`);
  console.log();

  console.log('执行概况:');
  console.log('-'.repeat(60));
  console.log(`  总任务数: ${report.totalTasks}`);
  console.log(`  成功任务: ${report.successfulTasks}`);
  console.log(`  失败任务: ${report.failedTasks}`);
  console.log(`  成功率: ${((report.successfulTasks / report.totalTasks) * 100).toFixed(2)}%`);
  console.log();

  if (report.failedTasks > 0) {
    console.log('失败任务:');
    console.log('-'.repeat(60));
    report.tasks.filter(t => !t.success).forEach(task => {
      console.log(`  ❌ ${task.taskName} (${task.taskId})`);
      console.log(`     错误: ${task.error}`);
    });
    console.log();
  }

  console.log('任务详情:');
  console.log('-'.repeat(60));
  report.tasks.forEach(task => {
    const status = task.success ? '✅' : '❌';
    console.log(`  ${status} ${task.taskName} (${task.taskId})`);

    if (task.success && task.result) {
      if (task.result.originalLength !== undefined) {
        console.log(`     原始长度: ${task.result.originalLength}`);
        console.log(`     清理后长度: ${task.result.cleanedLength}`);
        console.log(`     减少比例: ${task.result.reducedBy}`);
      }
      if (task.result.filesMoved !== undefined) {
        console.log(`     移动文件数: ${task.result.filesMoved}`);
      }
      if (task.result.urlsFound !== undefined) {
        console.log(`     提取URL: ${task.result.urlsFound}个`);
        console.log(`     提取邮箱: ${task.result.emailsFound}个`);
        console.log(`     提取电话: ${task.result.phoneNumbersFound}个`);
        console.log(`     提取日期: ${task.result.datesFound}个`);
        console.log(`     提取关键词: ${task.result.keywordsFound}个`);
      }
    }
  });

  console.log();
  console.log('='.repeat(60));
}

/**
 * 保存报告
 */
function saveReport(report, outputPath) {
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2), 'utf-8');
  console.log(`报告已保存: ${outputPath}`);
}

// 命令行接口
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
AutoWorkflow - 自动化工作流工具

用法:
  node AutoWorkflow.js --init <工作流名称>
  node AutoWorkflow.js --config <配置文件路径>
  node AutoWorkflow.js --list

功能:
  --init        初始化新的工作流配置
  --config      执行指定配置的工作流
  --list        列出可用的任务类型

任务类型:
  - speech-cleaner: 语音输入清理
  - file-organizer: 文件整理
  - info-extractor: 信息提取
    `);
    process.exit(0);
  }

  const command = args[0];

  if (command === '--init') {
    const workflowName = args[1];
    if (!workflowName) {
      console.error('错误: 请指定工作流名称');
      process.exit(1);
    }
    initConfig(workflowName);
  } else if (command === '--config') {
    const configPath = args[1];
    if (!configPath) {
      console.error('错误: 请指定配置文件路径');
      process.exit(1);
    }

    if (!fs.existsSync(configPath)) {
      console.error(`错误: 配置文件不存在: ${configPath}`);
      process.exit(1);
    }

    const config = loadConfig(configPath);
    const workingDir = path.dirname(path.resolve(configPath));

    const report = executeWorkflow(config, workingDir);
    printReport(report);

    const reportPath = path.join(workingDir, 'workflow-report.json');
    saveReport(report, reportPath);

    process.exit(report.failedTasks > 0 ? 1 : 0);
  } else if (command === '--list') {
    console.log('可用的任务类型:');
    console.log('-'.repeat(60));
    console.log('  speech-cleaner  - 语音输入清理');
    console.log('  file-organizer - 文件整理');
    console.log('  info-extractor - 信息提取');
  } else {
    console.error(`错误: 未知命令 ${command}`);
    process.exit(1);
  }
}

module.exports = {
  loadConfig,
  initConfig,
  executeWorkflow,
  printReport,
  saveReport
};