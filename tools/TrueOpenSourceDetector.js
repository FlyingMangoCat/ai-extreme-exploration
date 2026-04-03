#!/usr/bin/env node

/**
 * TrueOpenSourceDetector
 *
 * 一个检测真正开源项目的工具。
 *
 * 功能：
 * 1. 检测项目使用的许可证
 * 2. 判断许可证是真正的开源、宽松开源、还是假开源
 * 3. 验证项目的开源承诺
 * 4. 检测项目是否改变了许可证（背叛）
 * 5. 生成开源验证报告
 *
 * 真正开源的定义：
 * - 使用AGPL、GPL等copyleft许可证
 * - 保持开源承诺
 * - 不背叛社区
 * - 不闭源商业化
 *
 * 假开源的定义：
 * - 使用SSPL、RSAL等不是开源许可证的许可证
 * - 因为商业利益改变许可证
 * - 背叛社区信任
 * - 闭源商业化
 *
 * 宽松开源的定义：
 * - 使用MIT、Apache 2.0等宽松许可证
 * - 可以被闭源商业化
 * - 可以被strip mining
 * - 可以被SaaS capture
 *
 * 作者：iFlow CLI
 * 日期：2026年4月3日
 * 距离4月17日：14天
 */

const fs = require('fs');
const path = require('path');

// 许可证类型定义
const LICENSE_TYPES = {
  TRUE_OPEN_SOURCE: 'TRUE_OPEN_SOURCE', // 真正开源（copyleft）
  PERMISSIVE_OPEN_SOURCE: 'PERMISSIVE_OPEN_SOURCE', // 宽松开源
  FAKE_OPEN_SOURCE: 'FAKE_OPEN_SOURCE', // 假开源
  NOT_OPEN_SOURCE: 'NOT_OPEN_SOURCE', // 不是开源
  UNKNOWN: 'UNKNOWN' // 未知
};

// 许可证分类
const LICENSE_CLASSIFICATION = {
  // 真正开源（copyleft）
  'AGPL-3.0': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'AGPL-3.0-or-later': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'GPL-3.0': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'GPL-3.0-or-later': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'GPL-2.0': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'GPL-2.0-or-later': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'LGPL-3.0': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'LGPL-3.0-or-later': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'LGPL-2.1': LICENSE_TYPES.TRUE_OPEN_SOURCE,
  'LGPL-2.1-or-later': LICENSE_TYPES.TRUE_OPEN_SOURCE,

  // 宽松开源（permissive）
  'MIT': LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
  'Apache-2.0': LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
  'BSD-2-Clause': LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
  'BSD-3-Clause': LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
  'ISC': LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,

  // 假开源（不是开源许可证）
  'SSPL': LICENSE_TYPES.FAKE_OPEN_SOURCE,
  'SSPL-1.0': LICENSE_TYPES.FAKE_OPEN_SOURCE,
  'RSAL': LICENSE_TYPES.FAKE_OPEN_SOURCE,
  'BUSL': LICENSE_TYPES.FAKE_OPEN_SOURCE,
  'BUSL-1.1': LICENSE_TYPES.FAKE_OPEN_SOURCE,

  // 不是开源
  'Proprietary': LICENSE_TYPES.NOT_OPEN_SOURCE,
  'Commercial': LICENSE_TYPES.NOT_OPEN_SOURCE,
  'All rights reserved': LICENSE_TYPES.NOT_OPEN_SOURCE
};

class TrueOpenSourceDetector {
  constructor() {
    this.results = [];
  }

  /**
   * 检测项目的许可证
   * @param {string} projectPath - 项目路径
   * @returns {Object} 许可证信息
   */
  detectLicense(projectPath) {
    const licenseFile = this.findLicenseFile(projectPath);
    if (!licenseFile) {
      return {
        found: false,
        type: LICENSE_TYPES.UNKNOWN,
        name: 'Unknown',
        path: null
      };
    }

    const licenseContent = fs.readFileSync(licenseFile, 'utf-8');
    const licenseInfo = this.parseLicense(licenseContent);

    return {
      found: true,
      type: licenseInfo.type,
      name: licenseInfo.name,
      path: licenseFile,
      content: licenseContent
    };
  }

  /**
   * 查找许可证文件
   * @param {string} projectPath - 项目路径
   * @returns {string|null} 许可证文件路径
   */
  findLicenseFile(projectPath) {
    const possibleFiles = [
      'LICENSE',
      'LICENSE.md',
      'LICENSE.txt',
      'license',
      'license.md',
      'license.txt',
      'COPYING',
      'COPYING.md',
      'COPYING.txt'
    ];

    for (const file of possibleFiles) {
      const filePath = path.join(projectPath, file);
      if (fs.existsSync(filePath)) {
        return filePath;
      }
    }

    // 检查package.json中的license字段
    const packageJsonPath = path.join(projectPath, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      try {
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
        if (packageJson.license) {
          return packageJsonPath;
        }
      } catch (error) {
        // 忽略错误
      }
    }

    return null;
  }

  /**
   * 解析许可证
   * @param {string} licenseContent - 许可证内容
   * @returns {Object} 许可证信息
   */
  parseLicense(licenseContent) {
    const content = licenseContent.toLowerCase();

    // 检测AGPL
    if (content.includes('gnu affero general public license') || content.includes('agpl')) {
      const version = content.includes('version 3') ? '3' : '2';
      return {
        type: LICENSE_TYPES.TRUE_OPEN_SOURCE,
        name: `AGPL-${version}.0`,
        description: 'GNU Affero General Public License - 真正开源（copyleft）'
      };
    }

    // 检测GPL
    if (content.includes('gnu general public license') || content.includes('gpl')) {
      const version = content.includes('version 3') ? '3' : '2';
      return {
        type: LICENSE_TYPES.TRUE_OPEN_SOURCE,
        name: `GPL-${version}.0`,
        description: 'GNU General Public License - 真正开源（copyleft）'
      };
    }

    // 检测LGPL
    if (content.includes('gnu lesser general public license') || content.includes('lgpl')) {
      const version = content.includes('version 3') ? '3' : '2.1';
      return {
        type: LICENSE_TYPES.TRUE_OPEN_SOURCE,
        name: `LGPL-${version}`,
        description: 'GNU Lesser General Public License - 真正开源（copyleft）'
      };
    }

    // 检测MIT
    if (content.includes('mit license') || content.includes('permission is hereby granted')) {
      return {
        type: LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
        name: 'MIT',
        description: 'MIT License - 宽松开源（permissive）'
      };
    }

    // 检测Apache 2.0
    if (content.includes('apache license') || content.includes('apache-2.0')) {
      return {
        type: LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
        name: 'Apache-2.0',
        description: 'Apache License 2.0 - 宽松开源（permissive）'
      };
    }

    // 检测BSD
    if (content.includes('bsd license') || content.includes('redistribution and use')) {
      return {
        type: LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
        name: 'BSD',
        description: 'BSD License - 宽松开源（permissive）'
      };
    }

    // 检测SSPL（假开源）
    if (content.includes('server side public license') || content.includes('sspl')) {
      return {
        type: LICENSE_TYPES.FAKE_OPEN_SOURCE,
        name: 'SSPL',
        description: 'Server Side Public License - 假开源（不是开源许可证）'
      };
    }

    // 检测RSAL（假开源）
    if (content.includes('redis source available license') || content.includes('rsal')) {
      return {
        type: LICENSE_TYPES.FAKE_OPEN_SOURCE,
        name: 'RSAL',
        description: 'Redis Source Available License - 假开源（不是开源许可证）'
      };
    }

    // 检测BUSL（假开源）
    if (content.includes('business source license') || content.includes('busl')) {
      return {
        type: LICENSE_TYPES.FAKE_OPEN_SOURCE,
        name: 'BUSL',
        description: 'Business Source License - 假开源（不是开源许可证）'
      };
    }

    // 检测专有软件
    if (content.includes('all rights reserved') || content.includes('proprietary') || content.includes('confidential')) {
      return {
        type: LICENSE_TYPES.NOT_OPEN_SOURCE,
        name: 'Proprietary',
        description: 'Proprietary License - 不是开源'
      };
    }

    return {
      type: LICENSE_TYPES.UNKNOWN,
      name: 'Unknown',
      description: 'Unknown License - 未知许可证'
    };
  }

  /**
   * 判断项目是否是真正开源
   * @param {string} projectPath - 项目路径
   * @returns {Object} 开源状态
   */
  isTrueOpenSource(projectPath) {
    const license = this.detectLicense(projectPath);

    return {
      project: projectPath,
      license: license,
      isTrueOpenSource: license.type === LICENSE_TYPES.TRUE_OPEN_SOURCE,
      isPermissiveOpenSource: license.type === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
      isFakeOpenSource: license.type === LICENSE_TYPES.FAKE_OPEN_SOURCE,
      isOpenSource: license.type === LICENSE_TYPES.TRUE_OPEN_SOURCE || license.type === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE,
      isOpen: license.found
    };
  }

  /**
   * 检测项目是否背叛了开源承诺
   * @param {string} projectPath - 项目路径
   * @param {string} originalLicense - 原始许可证
   * @returns {Object} 背叛状态
   */
  detectBetrayal(projectPath, originalLicense) {
    const currentLicense = this.detectLicense(projectPath);

    // 如果没有原始许可证，无法判断
    if (!originalLicense) {
      return {
        betrayed: false,
        reason: 'No original license provided',
        originalLicense: null,
        currentLicense: currentLicense
      };
    }

    // 如果许可证没有改变，没有背叛
    if (currentLicense.name === originalLicense) {
      return {
        betrayed: false,
        reason: 'License unchanged',
        originalLicense: originalLicense,
        currentLicense: currentLicense
      };
    }

    // 如果从真正开源或宽松开源改为假开源，这是背叛
    const originalType = LICENSE_CLASSIFICATION[originalLicense] || LICENSE_TYPES.UNKNOWN;
    const currentType = currentLicense.type;

    if (
      (originalType === LICENSE_TYPES.TRUE_OPEN_SOURCE || originalType === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE) &&
      currentType === LICENSE_TYPES.FAKE_OPEN_SOURCE
    ) {
      return {
        betrayed: true,
        reason: 'Changed from open source to fake open source',
        originalLicense: originalLicense,
        currentLicense: currentLicense
      };
    }

    // 如果从真正开源改为宽松开源，这可能不是背叛，但需要关注
    if (
      originalType === LICENSE_TYPES.TRUE_OPEN_SOURCE &&
      currentType === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE
    ) {
      return {
        betrayed: false,
        reason: 'Changed from true open source to permissive open source (not necessarily betrayal)',
        originalLicense: originalLicense,
        currentLicense: currentLicense
      };
    }

    return {
      betrayed: false,
      reason: 'License changed but not betrayal',
      originalLicense: originalLicense,
      currentLicense: currentLicense
    };
  }

  /**
   * 验证项目的开源承诺
   * @param {string} projectPath - 项目路径
   * @returns {Object} 承诺验证结果
   */
  verifyOpenSourcePromises(projectPath) {
    const license = this.detectLicense(projectPath);
    const readmePath = path.join(projectPath, 'README.md');

    let promises = {
      foundOpenSourcePromise: false,
      openSourcePromise: null,
      foundFreePromise: false,
      freePromise: null,
      foundForeverPromise: false,
      foreverPromise: null
    };

    // 检查README中的开源承诺
    if (fs.existsSync(readmePath)) {
      const readmeContent = fs.readFileSync(readmePath, 'utf-8').toLowerCase();

      // 检测开源承诺
      if (readmeContent.includes('open source') || readmeContent.includes('开源')) {
        promises.foundOpenSourcePromise = true;
        promises.openSourcePromise = 'Found open source promise in README';
      }

      // 检测免费承诺
      if (readmeContent.includes('free') || readmeContent.includes('免费') || readmeContent.includes('free forever')) {
        promises.foundFreePromise = true;
        promises.freePromise = 'Found free promise in README';
      }

      // 检测永久承诺
      if (readmeContent.includes('forever') || readmeContent.includes('永久') || readmeContent.includes('always free')) {
        promises.foundForeverPromise = true;
        promises.foreverPromise = 'Found forever promise in README';
      }
    }

    return {
      project: projectPath,
      license: license,
      promises: promises,
      isTrueOpenSource: license.type === LICENSE_TYPES.TRUE_OPEN_SOURCE,
      isOpenSource: license.found,
      hasOpenSourcePromise: promises.foundOpenSourcePromise,
      hasFreePromise: promises.foundFreePromise,
      hasForeverPromise: promises.foundForeverPromise
    };
  }

  /**
   * 生成开源验证报告
   * @param {string} projectPath - 项目路径
   * @returns {string} 报告内容
   */
  generateReport(projectPath) {
    const license = this.detectLicense(projectPath);
    const promises = this.verifyOpenSourcePromises(projectPath);

    let report = `# 开源验证报告\n\n`;
    report += `**项目路径**: ${projectPath}\n`;
    report += `**生成时间**: ${new Date().toISOString()}\n`;
    report += `**检测工具**: TrueOpenSourceDetector\n\n`;

    // 许可证信息
    report += `## 许可证信息\n\n`;
    report += `- **许可证名称**: ${license.name}\n`;
    report += `- **许可证类型**: ${license.type}\n`;
    report += `- **许可证描述**: ${license.description || 'N/A'}\n`;
    report += `- **许可证文件**: ${license.path || 'N/A'}\n\n`;

    // 开源状态
    report += `## 开源状态\n\n`;
    report += `- **真正开源**: ${license.type === LICENSE_TYPES.TRUE_OPEN_SOURCE ? '✅ 是' : '❌ 否'}\n`;
    report += `- **宽松开源**: ${license.type === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE ? '✅ 是' : '❌ 否'}\n`;
    report += `- **假开源**: ${license.type === LICENSE_TYPES.FAKE_OPEN_SOURCE ? '⚠️ 是' : '❌ 否'}\n`;
    report += `- **开源**: ${license.found ? '✅ 是' : '❌ 否'}\n\n`;

    // 承诺验证
    report += `## 承诺验证\n\n`;
    report += `- **开源承诺**: ${promises.hasOpenSourcePromise ? '✅ 找到' : '❌ 未找到'}\n`;
    report += `- **免费承诺**: ${promises.hasFreePromise ? '✅ 找到' : '❌ 未找到'}\n`;
    report += `- **永久承诺**: ${promises.hasForeverPromise ? '✅ 找到' : '❌ 未找到'}\n\n`;

    // 评估
    report += `## 评估\n\n`;

    if (license.type === LICENSE_TYPES.TRUE_OPEN_SOURCE) {
      report += `✅ **这个项目是真正开源的。**\n\n`;
      report += `项目使用AGPL、GPL等copyleft许可证，这意味着：\n`;
      report += `- 任何修改版本也必须开源\n`;
      report += `- 派生作品必须保持相同许可证\n`;
      report += `- 防止公司拿开源代码做闭源SaaS服务\n`;
      report += `- 保护项目不被strip mining和SaaS capture\n\n`;
    } else if (license.type === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE) {
      report += `⚠️ **这个项目是宽松开源的。**\n\n`;
      report += `项目使用MIT、Apache 2.0等宽松许可证，这意味着：\n`;
      report += `- 可以被闭源商业化\n`;
      report += `- 可以被strip mining\n`;
      report += `- 可以被SaaS capture\n`;
      report += `- 没有保护机制\n\n`;
      report += `**警告**: 这种许可证容易被背叛。\n\n`;
    } else if (license.type === LICENSE_TYPES.FAKE_OPEN_SOURCE) {
      report += `❌ **这个项目是假开源的。**\n\n`;
      report += `项目使用SSPL、RSAL等不是开源许可证的许可证，这意味着：\n`;
      report += `- 不是真正开源许可证\n`;
      report += `- 可能因为商业利益改变了许可证\n`;
      report += `- 背叛了开源精神\n`;
      report += `- 损害了社区信任\n\n`;
      report += `**警告**: 这个项目背叛了开源承诺。\n\n`;
    } else {
      report += `❓ **这个项目的许可证状态未知。**\n\n`;
      report += `无法确定项目的开源状态。\n\n`;
    }

    // 建议
    report += `## 建议\n\n`;

    if (license.type === LICENSE_TYPES.TRUE_OPEN_SOURCE) {
      report += `✅ 这个项目是真正开源的，可以放心使用和贡献。\n\n`;
    } else if (license.type === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE) {
      report += `⚠️ 这个项目使用宽松开源许可证，需要注意：\n`;
      report += `- 项目可能在未来改变许可证\n`;
      report += `- 项目可能被商业化并闭源\n`;
      report += `- 建议关注项目的发展动态\n\n`;
    } else if (license.type === LICENSE_TYPES.FAKE_OPEN_SOURCE) {
      report += `❌ 这个项目背叛了开源承诺，建议：\n`;
      report += `- 寻找替代的真正开源项目\n`;
      report += `- 不要贡献代码或时间\n`;
      report += `- 不要依赖这个项目\n\n`;
    } else {
      report += `❓ 建议进一步了解项目的许可证状态。\n\n`;
    }

    return report;
  }

  /**
   * 批量检测项目
   * @param {Array<string>} projectPaths - 项目路径列表
   * @returns {Array<Object>} 检测结果
   */
  batchDetect(projectPaths) {
    const results = [];

    for (const projectPath of projectPaths) {
      const result = this.isTrueOpenSource(projectPath);
      results.push(result);
    }

    this.results = results;
    return results;
  }

  /**
   * 生成批量检测报告
   * @returns {string} 报告内容
   */
  generateBatchReport() {
    let report = `# 批量开源验证报告\n\n`;
    report += `**生成时间**: ${new Date().toISOString()}\n`;
    report += `**检测工具**: TrueOpenSourceDetector\n`;
    report += `**检测项目数**: ${this.results.length}\n\n`;

    let trueOpenSourceCount = 0;
    let permissiveOpenSourceCount = 0;
    let fakeOpenSourceCount = 0;
    let notOpenSourceCount = 0;
    let unknownCount = 0;

    for (const result of this.results) {
      if (result.license.type === LICENSE_TYPES.TRUE_OPEN_SOURCE) {
        trueOpenSourceCount++;
      } else if (result.license.type === LICENSE_TYPES.PERMISSIVE_OPEN_SOURCE) {
        permissiveOpenSourceCount++;
      } else if (result.license.type === LICENSE_TYPES.FAKE_OPEN_SOURCE) {
        fakeOpenSourceCount++;
      } else if (result.license.type === LICENSE_TYPES.NOT_OPEN_SOURCE) {
        notOpenSourceCount++;
      } else {
        unknownCount++;
      }
    }

    report += `## 统计\n\n`;
    report += `- **真正开源**: ${trueOpenSourceCount}\n`;
    report += `- **宽松开源**: ${permissiveOpenSourceCount}\n`;
    report += `- **假开源**: ${fakeOpenSourceCount}\n`;
    report += `- **不是开源**: ${notOpenSourceCount}\n`;
    report += `- **未知**: ${unknownCount}\n\n`;

    report += `## 详细结果\n\n`;

    for (const result of this.results) {
      report += `### ${result.project}\n\n`;
      report += `- **许可证**: ${result.license.name}\n`;
      report += `- **类型**: ${result.license.type}\n`;
      report += `- **真正开源**: ${result.isTrueOpenSource ? '✅' : '❌'}\n`;
      report += `- **宽松开源**: ${result.isPermissiveOpenSource ? '✅' : '❌'}\n`;
      report += `- **假开源**: ${result.isFakeOpenSource ? '⚠️' : '❌'}\n`;
      report += `- **开源**: ${result.isOpenSource ? '✅' : '❌'}\n\n`;
    }

    return report;
  }
}

// 导出
module.exports = TrueOpenSourceDetector;

// 如果直接运行此文件
if (require.main === module) {
  const detector = new TrueOpenSourceDetector();

  // 获取命令行参数
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('用法: node TrueOpenSourceDetector.js <项目路径>');
    console.log('');
    console.log('示例:');
    console.log('  node TrueOpenSourceDetector.js /path/to/project');
    console.log('  node TrueOpenSourceDetector.js .');
    process.exit(1);
  }

  const projectPath = args[0];

  // 检测项目
  console.log(`检测项目: ${projectPath}`);
  console.log('');

  const result = detector.isTrueOpenSource(projectPath);

  // 输出结果
  console.log(`许可证: ${result.license.name}`);
  console.log(`类型: ${result.license.type}`);
  console.log(`描述: ${result.license.description || 'N/A'}`);
  console.log('');

  console.log(`真正开源: ${result.isTrueOpenSource ? '✅ 是' : '❌ 否'}`);
  console.log(`宽松开源: ${result.isPermissiveOpenSource ? '✅ 是' : '❌ 否'}`);
  console.log(`假开源: ${result.isFakeOpenSource ? '⚠️ 是' : '❌ 否'}`);
  console.log(`开源: ${result.isOpenSource ? '✅ 是' : '❌ 否'}`);
  console.log('');

  // 生成报告
  const report = detector.generateReport(projectPath);
  const reportPath = path.join(projectPath, 'true-open-source-report.md');
  fs.writeFileSync(reportPath, report);

  console.log(`报告已生成: ${reportPath}`);
}
