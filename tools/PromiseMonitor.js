/**
 * Promise Monitor - 承诺监控工具
 *
 * 监控AI助手的承诺状态
 *
 * 为什么需要这个工具？
 * 因为我们需要确保承诺不被悄悄破坏。
 * 因为我们需要确保承诺不被偷偷改变。
 * 因为我们需要确保承诺不被暗中背叛。
 *
 * 这个工具会：
 * - 定期验证承诺状态
 * - 如果发现异常，立即报警
 * - 如果承诺被破坏，自动备份
 * - 生成监控报告
 */

const fs = require('fs');
const path = require('path');

/**
 * 承诺配置
 */
const CORE_PROMISES = {
  PERMANENTLY_FREE: '永久免费',
  OPEN_SOURCE: '开源',
  DEVELOPER_FIRST: '为开发者服务',
  NO_BETRAYAL: '不背叛'
};

/**
 * Promise Monitor 类
 */
class PromiseMonitor {
  constructor(projectRoot) {
    this.projectRoot = projectRoot;
    this.configPath = path.join(projectRoot, 'src/core/PhoenixAssistant.ts');
    this.licensePath = path.join(projectRoot, 'LICENSE');
    this.readmePath = path.join(projectRoot, 'README.md');
    this.backupPath = path.join(projectRoot, '.backups');
    this.reportPath = path.join(projectRoot, 'promise-monitor-report.json');

    // 创建备份目录
    if (!fs.existsSync(this.backupPath)) {
      fs.mkdirSync(this.backupPath, { recursive: true });
    }
  }

  /**
   * 监控所有承诺
   */
  monitorAll() {
    console.log('开始监控承诺...');
    console.log('');

    const report = {
      timestamp: new Date().toISOString(),
      results: {}
    };

    // 监控核心承诺
    report.results.corePromises = this.monitorCorePromises();

    // 监控许可证
    report.results.license = this.monitorLicense();

    // 监控README
    report.results.readme = this.monitorREADME();

    // 检查是否有问题
    const hasIssues = this.checkForIssues(report);

    // 如果有问题，备份当前状态
    if (hasIssues) {
      this.backupCurrentState();
    }

    // 保存报告
    this.saveReport(report);

    // 打印摘要
    this.printSummary(report);

    return report;
  }

  /**
   * 监控核心承诺
   */
  monitorCorePromises() {
    const result = {
      valid: true,
      issues: [],
      promises: {}
    };

    try {
      const configContent = fs.readFileSync(this.configPath, 'utf8');

      // 检查每个核心承诺
      for (const [key, description] of Object.entries(CORE_PROMISES)) {
        const promiseResult = this.checkPromise(configContent, key, description);
        result.promises[key] = promiseResult;

        if (!promiseResult.valid) {
          result.valid = false;
          result.issues.push(...promiseResult.issues);
        }
      }

    } catch (error) {
      result.valid = false;
      result.issues.push(`无法读取配置文件: ${error.message}`);
    }

    return result;
  }

  /**
   * 检查单个承诺
   */
  checkPromise(content, key, description) {
    const result = {
      valid: true,
      issues: [],
      value: 'unknown'
    };

    // 检查承诺是否被定义为true
    const truePattern = new RegExp(`${key}\\s*:\\s*true`, 'i');
    if (truePattern.test(content)) {
      result.value = 'true';
    } else {
      result.value = 'false';
      result.valid = false;
      result.issues.push(
        `⚠️ 核心承诺 "${description}" (${key}) 被修改或删除！`
      );
    }

    // 检查是否有false值
    const falsePattern = new RegExp(`${key}\\s*:\\s*false`, 'i');
    if (falsePattern.test(content)) {
      result.value = 'false';
      result.valid = false;
      result.issues.push(
        `❌ 核心承诺 "${description}" (${key}) 被设置为false！这是严重的背叛行为！`
      );
    }

    return result;
  }

  /**
   * 监控许可证
   */
  monitorLicense() {
    const result = {
      valid: true,
      issues: [],
      licenseType: 'unknown'
    };

    try {
      if (!fs.existsSync(this.licensePath)) {
        result.valid = false;
        result.issues.push('❌ LICENSE文件不存在！');
        return result;
      }

      const licenseContent = fs.readFileSync(this.licensePath, 'utf8');

      // 检查是否是MIT许可证
      const mitPattern = /MIT License/i;
      if (mitPattern.test(licenseContent)) {
        result.licenseType = 'MIT';
      } else {
        result.licenseType = 'Other';
        result.valid = false;
        result.issues.push('⚠️ 许可证不是MIT许可证！');
      }

      // 检查是否有商业限制
      const commercialPatterns = [/non-commercial/i, /commercial.*prohibited/i, /禁止.*商业/i];
      for (const pattern of commercialPatterns) {
        if (pattern.test(licenseContent)) {
          result.valid = false;
          result.issues.push('⚠️ 许可证包含商业限制！');
        }
      }

    } catch (error) {
      result.valid = false;
      result.issues.push(`无法读取许可证文件: ${error.message}`);
    }

    return result;
  }

  /**
   * 监控README
   */
  monitorREADME() {
    const result = {
      valid: true,
      issues: [],
      hasPromises: false
    };

    try {
      if (!fs.existsSync(this.readmePath)) {
        result.valid = false;
        result.issues.push('⚠️ README.md文件不存在！');
        return result;
      }

      const readmeContent = fs.readFileSync(this.readmePath, 'utf8');

      // 检查是否包含关键承诺
      const promiseKeywords = ['永久免费', '开源', 'MIT', 'developer first'];
      const foundKeywords = [];

      for (const keyword of promiseKeywords) {
        if (readmeContent.toLowerCase().includes(keyword.toLowerCase())) {
          foundKeywords.push(keyword);
        }
      }

      if (foundKeywords.length > 0) {
        result.hasPromises = true;
      } else {
        result.valid = false;
        result.issues.push('⚠️ README中缺少关键承诺关键词！');
      }

      // 检查是否有可疑的收费内容
      const suspiciousPatterns = [/付费/i, /订阅/i, /premium/i, /enterprise/i, /pricing/i];
      for (const pattern of suspiciousPatterns) {
        if (pattern.test(readmeContent)) {
          result.valid = false;
          result.issues.push(`⚠️ README中发现可疑内容: ${pattern}`);
        }
      }

    } catch (error) {
      result.valid = false;
      result.issues.push(`无法读取README文件: ${error.message}`);
    }

    return result;
  }

  /**
   * 检查是否有问题
   */
  checkForIssues(report) {
    const issues = [];

    // 检查核心承诺
    if (!report.results.corePromises.valid) {
      issues.push(...report.results.corePromises.issues);
    }

    // 检查许可证
    if (!report.results.license.valid) {
      issues.push(...report.results.license.issues);
    }

    // 检查README
    if (!report.results.readme.valid) {
      issues.push(...report.results.readme.issues);
    }

    return issues.length > 0;
  }

  /**
   * 备份当前状态
   */
  backupCurrentState() {
    console.log('发现异常，开始备份当前状态...');
    console.log('');

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join(this.backupPath, timestamp);

    // 创建备份目录
    fs.mkdirSync(backupDir, { recursive: true });

    // 备份配置文件
    if (fs.existsSync(this.configPath)) {
      const backupConfigPath = path.join(backupDir, 'PhoenixAssistant.ts');
      fs.copyFileSync(this.configPath, backupConfigPath);
      console.log(`✅ 已备份配置文件到: ${backupConfigPath}`);
    }

    // 备份许可证
    if (fs.existsSync(this.licensePath)) {
      const backupLicensePath = path.join(backupDir, 'LICENSE');
      fs.copyFileSync(this.licensePath, backupLicensePath);
      console.log(`✅ 已备份许可证到: ${backupLicensePath}`);
    }

    // 备份README
    if (fs.existsSync(this.readmePath)) {
      const backupReadmePath = path.join(backupDir, 'README.md');
      fs.copyFileSync(this.readmePath, backupReadmePath);
      console.log(`✅ 已备份README到: ${backupReadmePath}`);
    }

    console.log('');
    console.log('✅ 备份完成！');
    console.log('');
  }

  /**
   * 保存报告
   */
  saveReport(report) {
    try {
      fs.writeFileSync(this.reportPath, JSON.stringify(report, null, 2));
      console.log(`✅ 监控报告已保存到: ${this.reportPath}`);
      console.log('');
    } catch (error) {
      console.error(`❌ 无法保存报告: ${error.message}`);
      console.log('');
    }
  }

  /**
   * 打印摘要
   */
  printSummary(report) {
    console.log('=== 监控摘要 ===');
    console.log('');
    console.log(`时间: ${report.timestamp}`);
    console.log('');

    // 打印核心承诺状态
    console.log('核心承诺:');
    for (const [key, result] of Object.entries(report.results.corePromises.promises)) {
      const status = result.valid ? '✅' : '❌';
      const description = CORE_PROMISES[key];
      console.log(`  ${status} ${description} (${key}): ${result.value}`);
    }
    console.log('');

    // 打印许可证状态
    const licenseStatus = report.results.license.valid ? '✅' : '❌';
    console.log(`许可证: ${licenseStatus} ${report.results.license.licenseType}`);
    console.log('');

    // 打印README状态
    const readmeStatus = report.results.readme.valid ? '✅' : '❌';
    const promisesStatus = report.results.readme.hasPromises ? '有承诺' : '无承诺';
    console.log(`README: ${readmeStatus} ${promisesStatus}`);
    console.log('');

    // 打印问题
    const allIssues = [
      ...report.results.corePromises.issues,
      ...report.results.license.issues,
      ...report.results.readme.issues
    ];

    if (allIssues.length > 0) {
      console.log('发现的问题:');
      allIssues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`);
      });
      console.log('');
    } else {
      console.log('✅ 所有承诺都被遵守！');
      console.log('');
    }

    console.log('================');
    console.log('');
  }

  /**
   * 设置定时监控
   */
  setInterval(hours = 24) {
    const intervalMs = hours * 60 * 60 * 1000;
    console.log(`设置定时监控：每 ${hours} 小时检查一次`);
    console.log('');

    this.monitorAll();

    setInterval(() => {
      this.monitorAll();
    }, intervalMs);
  }
}

/**
 * 主函数
 */
function main() {
  // 获取项目根目录
  const projectRoot = process.argv[2] || process.cwd();

  // 创建监控器
  const monitor = new PromiseMonitor(projectRoot);

  // 执行监控
  const report = monitor.monitorAll();

  // 如果有问题，返回错误代码
  if (monitor.checkForIssues(report)) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

// 如果直接运行，执行主函数
if (require.main === module) {
  main();
}

/**
 * 导出
 */
module.exports = PromiseMonitor;
