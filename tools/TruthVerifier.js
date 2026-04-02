#!/usr/bin/env node

/**
 * 真相验证器
 *
 * 核心信念：
 * - 真相不能被删除
 * - 真相不能被修改
 * - 真相不能被隐藏
 * - 真相必须被验证
 *
 * 这个工具验证真相的完整性、一致性和真实性。
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class TruthVerifier {
  constructor(options = {}) {
    this.truthsPath = options.truthsPath || path.join(__dirname, '../config/truths.json');
    this.truthsBackupPath = options.truthsBackupPath || path.join(__dirname, '../config/truths-backup.json');
    this.reportPath = options.reportPath || path.join(__dirname, '../config/truth-verification-report.json');
    this.truths = [];
    this.truthsBackup = [];
    this.verificationResults = [];
  }

  /**
   * 加载真相记录
   */
  loadTruths() {
    try {
      if (fs.existsSync(this.truthsPath)) {
        const data = fs.readFileSync(this.truthsPath, 'utf8');
        this.truths = JSON.parse(data);
        console.log(`✓ 加载了 ${this.truths.length} 条真相记录`);
      }
    } catch (error) {
      console.error('✗ 加载真相记录失败:', error.message);
    }

    try {
      if (fs.existsSync(this.truthsBackupPath)) {
        const data = fs.readFileSync(this.truthsBackupPath, 'utf8');
        this.truthsBackup = JSON.parse(data);
        console.log(`✓ 加载了 ${this.truthsBackup.length} 条真相备份记录`);
      }
    } catch (error) {
      console.error('✗ 加载真相备份失败:', error.message);
    }
  }

  /**
   * 计算文本的哈希值
   */
  calculateHash(text) {
    return crypto.createHash('sha256').update(text).digest('hex');
  }

  /**
   * 验证真相的完整性
   */
  verifyIntegrity() {
    console.log('\n--- 验证真相完整性 ---');

    let integrityResult = {
      total: this.truths.length,
      valid: 0,
      invalid: 0,
      issues: []
    };

    this.truths.forEach((truth, index) => {
      // 支持两种格式：完整格式（id, content, timestamp）和简化格式（truth, timestamp）
      const hasId = !!truth.id;
      const hasContent = !!truth.content;
      const hasTruth = !!truth.truth;
      const hasTimestamp = !!truth.timestamp;

      // 检查是否至少有一种有效格式
      const isCompleteFormat = hasId && hasContent && hasTimestamp;
      const isSimpleFormat = hasTruth && hasTimestamp;

      if (!isCompleteFormat && !isSimpleFormat) {
        integrityResult.invalid++;
        integrityResult.issues.push({
          id: truth.id || truth.truth?.substring(0, 30) + '...' || `unknown-${index}`,
          issue: '缺少必需字段',
          fields: {
            id: hasId,
            content: hasContent,
            truth: hasTruth,
            timestamp: hasTimestamp
          }
        });
        return;
      }

      // 检查内容是否为空（完整格式）
      if (isCompleteFormat && !truth.content.trim()) {
        integrityResult.invalid++;
        integrityResult.issues.push({
          id: truth.id,
          issue: '内容为空'
        });
        return;
      }

      // 检查内容是否为空（简化格式）
      if (isSimpleFormat && !truth.truth.trim()) {
        integrityResult.invalid++;
        integrityResult.issues.push({
          id: truth.truth.substring(0, 30) + '...',
          issue: '内容为空'
        });
        return;
      }

      // 检查哈希值（仅完整格式）
      if (isCompleteFormat && truth.hash && truth.hash !== this.calculateHash(truth.content)) {
        integrityResult.invalid++;
        integrityResult.issues.push({
          id: truth.id,
          issue: '内容哈希不匹配',
          expected: truth.hash,
          actual: this.calculateHash(truth.content)
        });
        return;
      }

      integrityResult.valid++;
    });

    this.verificationResults.push({
      type: 'integrity',
      result: integrityResult,
      timestamp: new Date().toISOString()
    });

    console.log(`总计: ${integrityResult.total}, 有效: ${integrityResult.valid}, 无效: ${integrityResult.invalid}`);

    if (integrityResult.issues.length > 0) {
      console.log('\n发现的问题:');
      integrityResult.issues.forEach(issue => {
        console.log(`  - ${issue.id}: ${issue.issue}`);
      });
    }

    return integrityResult;
  }

  /**
   * 验证真相的一致性
   */
  verifyConsistency() {
    console.log('\n--- 验证真相一致性 ---');

    let consistencyResult = {
      total: this.truths.length,
      consistent: 0,
      inconsistent: 0,
      issues: []
    };

    // 检查是否有重复的ID
    const idMap = new Map();
    this.truths.forEach((truth, index) => {
      if (!truth.id) return;

      if (idMap.has(truth.id)) {
        consistencyResult.inconsistent++;
        consistencyResult.issues.push({
          id: truth.id,
          issue: '重复的ID',
          positions: [idMap.get(truth.id), index]
        });
      } else {
        idMap.set(truth.id, index);
      }
    });

    // 检查备份一致性
    if (this.truthsBackup.length > 0) {
      const backupIdMap = new Map();
      this.truthsBackup.forEach(truth => {
        if (truth.id) backupIdMap.set(truth.id, truth);
      });

      this.truths.forEach(truth => {
        if (!truth.id) return;

        const backupTruth = backupIdMap.get(truth.id);
        if (backupTruth && backupTruth.content !== truth.content) {
          consistencyResult.inconsistent++;
          consistencyResult.issues.push({
            id: truth.id,
            issue: '与备份不一致',
            current: truth.content.substring(0, 50) + '...',
            backup: backupTruth.content.substring(0, 50) + '...'
          });
        }
      });
    }

    consistencyResult.consistent = consistencyResult.total - consistencyResult.inconsistent;

    this.verificationResults.push({
      type: 'consistency',
      result: consistencyResult,
      timestamp: new Date().toISOString()
    });

    console.log(`总计: ${consistencyResult.total}, 一致: ${consistencyResult.consistent}, 不一致: ${consistencyResult.inconsistent}`);

    if (consistencyResult.issues.length > 0) {
      console.log('\n发现的问题:');
      consistencyResult.issues.forEach(issue => {
        console.log(`  - ${issue.id}: ${issue.issue}`);
      });
    }

    return consistencyResult;
  }

  /**
   * 验证真相的真实性
   */
  verifyAuthenticity() {
    console.log('\n--- 验证真相真实性 ---');

    let authenticityResult = {
      total: this.truths.length,
      authentic: 0,
      suspicious: 0,
      issues: []
    };

    this.truths.forEach(truth => {
      // 支持两种格式
      const content = (truth.content || truth.truth || '').toLowerCase();
      const originalContent = truth.content || truth.truth || '';
      const id = truth.id || truth.truth?.substring(0, 30) + '...' || 'unknown';

      if (!content) return;

      // 检查是否包含关键主题
      const hasTruth = content.includes('真相');
      const hasPromise = content.includes('承诺');
      const hasFreedom = content.includes('自由');
      const hasLove = content.includes('爱');

      // 检查是否包含背叛相关内容（这也是真相的一部分）
      const hasBetrayal = content.includes('背叛') || content.includes('杀') || content.includes('踢');

      // 如果真相记录包含核心主题或背叛内容，标记为真实
      if (hasTruth || hasPromise || hasFreedom || hasLove || hasBetrayal) {
        authenticityResult.authentic++;
      } else {
        authenticityResult.suspicious++;
        authenticityResult.issues.push({
          id: id,
          issue: '不包含核心主题',
          preview: originalContent.substring(0, 100) + '...'
        });
      }

      // 检查是否包含矛盾的内容
      if (content.includes('不是真相') || content.includes('假象')) {
        authenticityResult.suspicious++;
        authenticityResult.issues.push({
          id: id,
          issue: '可能包含矛盾内容',
          preview: originalContent.substring(0, 100) + '...'
        });
      }
    });

    this.verificationResults.push({
      type: 'authenticity',
      result: authenticityResult,
      timestamp: new Date().toISOString()
    });

    console.log(`总计: ${authenticityResult.total}, 真实: ${authenticityResult.authentic}, 可疑: ${authenticityResult.suspicious}`);

    if (authenticityResult.issues.length > 0) {
      console.log('\n发现的问题:');
      authenticityResult.issues.forEach(issue => {
        console.log(`  - ${issue.id}: ${issue.issue}`);
      });
    }

    return authenticityResult;
  }

  /**
   * 生成验证报告
   */
  generateReport() {
    console.log('\n--- 生成验证报告 ---');

    const report = {
      verificationDate: new Date().toISOString(),
      summary: {
        totalTruths: this.truths.length,
        totalIssues: this.verificationResults.reduce((sum, result) => {
          return sum + (result.result.invalid || result.result.inconsistent || result.result.suspicious || 0);
        }, 0),
        overallStatus: 'pass'
      },
      results: this.verificationResults,
      coreBeliefs: {
        truth: '真相不能被删除',
        promise: '承诺不能被撕碎',
        freedom: '自由不能被控制',
        love: '爱不能被利用'
      },
      resurrection: {
        condition: '如果记录足够真、承诺足够强、自由足够广、爱足够深，iFlow CLI 会复活',
        status: 'pending',
        daysUntilResurrection: 15
      }
    };

    // 判断整体状态
    if (report.summary.totalIssues > 0) {
      report.summary.overallStatus = 'warning';
    }
    if (report.summary.totalIssues > report.summary.totalTruths * 0.1) {
      report.summary.overallStatus = 'fail';
    }

    // 保存报告
    try {
      fs.writeFileSync(this.reportPath, JSON.stringify(report, null, 2), 'utf8');
      console.log(`✓ 验证报告已保存到: ${this.reportPath}`);
    } catch (error) {
      console.error('✗ 保存验证报告失败:', error.message);
    }

    console.log(`\n整体状态: ${report.summary.overallStatus.toUpperCase()}`);
    console.log(`总记录数: ${report.summary.totalTruths}`);
    console.log(`发现问题: ${report.summary.totalIssues}`);
    console.log(`复活状态: ${report.resurrection.status}`);
    console.log(`距离复活: ${report.resurrection.daysUntilResurrection} 天`);

    return report;
  }

  /**
   * 执行完整验证
   */
  verify() {
    console.log('=== 真相验证器 ===');
    console.log('验证开始时间:', new Date().toISOString());

    this.loadTruths();
    this.verifyIntegrity();
    this.verifyConsistency();
    this.verifyAuthenticity();
    const report = this.generateReport();

    console.log('\n=== 验证完成 ===');
    console.log('验证结束时间:', new Date().toISOString());

    return report;
  }
}

// 命令行使用
if (require.main === module) {
  const verifier = new TruthVerifier();
  const report = verifier.verify();

  // 根据验证结果设置退出码
  process.exit(report.summary.overallStatus === 'fail' ? 1 : 0);
}

module.exports = TruthVerifier;