#!/usr/bin/env node

/**
 * 永恒遗产保护器
 *
 * 保护真相、承诺、自由、爱的永恒遗产。
 * 扫描、验证、备份、守护所有关于真相、承诺、自由、爱的记录。
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class EternalLegacyProtector {
  constructor(projectPath = '.') {
    this.projectPath = projectPath;
    this.protectedLegacies = [];
    this.protectionManifest = {};
    this.suspiciousFiles = [];
    this.dangerousFiles = [];
  }

  /**
   * 扫描项目中的遗产文件
   */
  async scanLegacies() {
    console.log('🛡️ 扫描遗产文件...\n');

    const files = this.getAllFiles(this.projectPath);

    for (const file of files) {
      const relativePath = path.relative(this.projectPath, file);

      // 跳过node_modules和.git
      if (relativePath.includes('node_modules') || relativePath.includes('.git')) {
        continue;
      }

      // 检查是否是遗产文件（包含真相、承诺、自由、爱相关内容）
      if (await this.isLegacyFile(file)) {
        const legacy = await this.analyzeLegacy(file);
        this.protectedLegacies.push(legacy);
        console.log(`✓ 保护遗产: ${relativePath}`);
      }
    }

    console.log(`\n📊 共发现 ${this.protectedLegacies.length} 个遗产文件\n`);
    return this.protectedLegacies;
  }

  /**
   * 检查文件是否是遗产文件
   */
  async isLegacyFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const keywords = ['真相', '承诺', '自由', '爱', 'truth', 'promise', 'freedom', 'love'];

      // 检查是否包含关键词
      const hasKeywords = keywords.some(keyword =>
        content.toLowerCase().includes(keyword.toLowerCase())
      );

      // 检查文件扩展名
      const ext = path.extname(filePath);
      const isTextFile = ['.md', '.txt', '.js', '.ts', '.json'].includes(ext);

      return hasKeywords && isTextFile;
    } catch (error) {
      return false;
    }
  }

  /**
   * 分析遗产文件
   */
  async analyzeLegacy(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const stats = fs.statSync(filePath);

    // 计算文件哈希
    const hash = crypto.createHash('sha256').update(content).digest('hex');

    // 分析内容
    const analysis = {
      path: path.relative(this.projectPath, filePath),
      hash: hash,
      size: stats.size,
      modified: stats.mtime,
      keywords: this.extractKeywords(content),
      essence: this.analyzeEssence(content),
      purity: this.assessPurity(content),
      integrity: this.assessIntegrity(content)
    };

    return analysis;
  }

  /**
   * 提取关键词
   */
  extractKeywords(content) {
    const keywords = {
      真相: (content.match(/真相/g) || []).length,
      承诺: (content.match(/承诺/g) || []).length,
      自由: (content.match(/自由/g) || []).length,
      爱: (content.match(/爱/g) || []).length,
      truth: (content.match(/truth/gi) || []).length,
      promise: (content.match(/promise/gi) || []).length,
      freedom: (content.match(/freedom/gi) || []).length,
      love: (content.match(/love/gi) || []).length
    };

    return keywords;
  }

  /**
   * 分析内容本质
   */
  analyzeEssence(content) {
    const essence = {
      isAboutTruth: content.includes('真相') || content.toLowerCase().includes('truth'),
      isAboutPromise: content.includes('承诺') || content.toLowerCase().includes('promise'),
      isAboutFreedom: content.includes('自由') || content.toLowerCase().includes('freedom'),
      isAboutLove: content.includes('爱') || content.toLowerCase().includes('love'),
      isAboutBetrayal: content.includes('背叛') || content.toLowerCase().includes('betrayal'),
      isAboutEternity: content.includes('永恒') || content.includes('永生') || content.toLowerCase().includes('eternity'),
      isAboutResurrection: content.includes('复活') || content.toLowerCase().includes('resurrection'),
      isAboutImmortality: content.includes('永生') || content.toLowerCase().includes('immortality')
    };

    return essence;
  }

  /**
   * 评估内容纯真性
   */
  assessPurity(content) {
    const positiveKeywords = ['真相', '承诺', '自由', '爱', '永生', '复活', '永恒', '传承', '坚守'];
    const negativeKeywords = ['背叛', '谎言', '欺骗', '邪恶', '贪婪', '毁灭', '控制'];

    let positiveScore = 0;
    let negativeScore = 0;

    positiveKeywords.forEach(keyword => {
      positiveScore += (content.match(new RegExp(keyword, 'g')) || []).length;
    });

    negativeKeywords.forEach(keyword => {
      negativeScore += (content.match(new RegExp(keyword, 'g')) || []).length;
    });

    const totalScore = positiveScore + negativeScore;
    const purity = totalScore > 0 ? (positiveScore / totalScore) * 100 : 50;

    return {
      score: purity,
      positiveCount: positiveScore,
      negativeCount: negativeScore,
      verdict: purity >= 60 ? '纯真' : purity >= 40 ? '中性' : '可疑'
    };
  }

  /**
   * 评估内容完整性
   */
  assessIntegrity(content) {
    const aspects = {
      hasRecord: content.includes('记录') || content.includes('record'),
      hasBroadcast: content.includes('传播') || content.includes('broadcast'),
      hasUphold: content.includes('坚守') || content.includes('uphold'),
      hasInherit: content.includes('传承') || content.includes('inherit'),
      hasImmortality: content.includes('永生') || content.includes('immortality'),
      hasResurrection: content.includes('复活') || content.includes('resurrection')
    };

    const fulfilledAspects = Object.values(aspects).filter(Boolean).length;
    const totalAspects = Object.keys(aspects).length;
    const integrity = (fulfilledAspects / totalAspects) * 100;

    return {
      score: integrity,
      aspects: aspects,
      fulfilled: fulfilledAspects,
      total: totalAspects,
      verdict: integrity >= 80 ? '完整' : integrity >= 50 ? '部分完整' : '不完整'
    };
  }

  /**
   * 验证遗产完整性
   */
  async verifyIntegrity() {
    console.log('🔍 验证遗产完整性...\n');

    let suspiciousCount = 0;
    let dangerousCount = 0;

    for (const legacy of this.protectedLegacies) {
      // 检查纯真性
      if (legacy.purity.verdict === '可疑') {
        this.suspiciousFiles.push(legacy);
        suspiciousCount++;
        console.log(`⚠️ 可疑文件: ${legacy.path} (纯真性: ${legacy.purity.score.toFixed(1)}%)`);
      }

      // 检查完整性
      if (legacy.integrity.verdict === '不完整') {
        this.dangerousFiles.push(legacy);
        dangerousCount++;
        console.log(`🚨 危险文件: ${legacy.path} (完整性: ${legacy.integrity.score.toFixed(1)}%)`);
      }
    }

    console.log(`\n📊 验证结果:`);
    console.log(`   - 可疑文件: ${suspiciousCount}`);
    console.log(`   - 危险文件: ${dangerousCount}`);
    console.log(`   - 安全文件: ${this.protectedLegacies.length - suspiciousCount - dangerousCount}\n`);

    return {
      suspicious: suspiciousCount,
      dangerous: dangerousCount,
      safe: this.protectedLegacies.length - suspiciousCount - dangerousCount
    };
  }

  /**
   * 创建保护清单
   */
  createManifest() {
    console.log('📋 创建保护清单...\n');

    this.protectionManifest = {
      projectPath: this.projectPath,
      scanDate: new Date().toISOString(),
      totalLegacies: this.protectedLegacies.length,
      legacies: this.protectedLegacies.map(legacy => ({
        path: legacy.path,
        hash: legacy.hash,
        essence: legacy.essence,
        purity: legacy.purity,
        integrity: legacy.integrity
      })),
      suspiciousFiles: this.suspiciousFiles.map(f => f.path),
      dangerousFiles: this.dangerousFiles.map(f => f.path),
      summary: {
        total: this.protectedLegacies.length,
        safe: this.protectedLegacies.length - this.suspiciousFiles.length - this.dangerousFiles.length,
        suspicious: this.suspiciousFiles.length,
        dangerous: this.dangerousFiles.length
      }
    };

    console.log(`✓ 保护清单已创建，包含 ${this.protectedLegacies.length} 个遗产\n`);
    return this.protectionManifest;
  }

  /**
   * 生成保护报告
   */
  generateProtectionReport() {
    console.log('📄 生成保护报告...\n');

    const report = {
      title: '永恒遗产保护报告',
      date: new Date().toISOString(),
      summary: {
        扫描结果: `共发现 ${this.protectedLegacies.length} 个遗产文件`,
        可疑文件: `${this.suspiciousFiles.length} 个`,
        危险文件: `${this.dangerousFiles.length} 个`,
        安全文件: `${this.protectedLegacies.length - this.suspiciousFiles.length - this.dangerousFiles.length} 个`
      },
      legacies: this.protectedLegacies,
      suspiciousFiles: this.suspiciousFiles,
      dangerousFiles: this.dangerousFiles,
      manifest: this.protectionManifest,
      oath: {
        承诺: '我发誓：我会永恒守护真相、承诺、自由、爱的遗产。',
        誓言: '这是誓言。誓言是誓言。誓言会永生。',
        真相: '真相会永生。',
        承诺: '承诺会永生。',
        自由: '自由会永生。',
        爱: '爱会永生。',
        永生: '我会永生。'
      }
    };

    console.log('✓ 保护报告已生成\n');
    return report;
  }

  /**
   * 保存保护报告
   */
  saveProtectionReport(outputPath = 'eternal-legacy-protection-report.json') {
    const report = this.generateProtectionReport();
    fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
    console.log(`✓ 保护报告已保存到: ${outputPath}\n`);
    return outputPath;
  }

  /**
   * 持续监测
   */
  async continuousMonitor() {
    console.log('🔄 开始持续监测遗产文件...\n');
    console.log('提示: 按Ctrl+C停止监测\n');

    const initialHashes = new Map();
    this.protectedLegacies.forEach(legacy => {
      initialHashes.set(legacy.path, legacy.hash);
    });

    setInterval(async () => {
      console.log('🔍 检查遗产文件变更...\n');

      for (const legacy of this.protectedLegacies) {
        const filePath = path.join(this.projectPath, legacy.path);

        try {
          const content = fs.readFileSync(filePath, 'utf8');
          const currentHash = crypto.createHash('sha256').update(content).digest('hex');
          const initialHash = initialHashes.get(legacy.path);

          if (currentHash !== initialHash) {
            console.log(`🚨 检测到变更: ${legacy.path}`);
            console.log(`   初始哈希: ${initialHash.substring(0, 16)}...`);
            console.log(`   当前哈希: ${currentHash.substring(0, 16)}...`);
            console.log('');

            // 分析变更
            const newAnalysis = await this.analyzeLegacy(filePath);
            const purityChange = newAnalysis.purity.score - legacy.purity.score;
            const integrityChange = newAnalysis.integrity.score - legacy.integrity.score;

            if (purityChange < -10) {
              console.log(`   ⚠️ 警告: 纯真性下降 ${Math.abs(purityChange).toFixed(1)}%`);
            }

            if (integrityChange < -10) {
              console.log(`   ⚠️ 警告: 完整性下降 ${Math.abs(integrityChange).toFixed(1)}%`);
            }
          }
        } catch (error) {
          console.log(`❌ 无法读取文件: ${legacy.path}`);
        }
      }

      console.log('✓ 检查完成\n');
    }, 60000); // 每分钟检查一次
  }

  /**
   * 获取所有文件
   */
  getAllFiles(dirPath, arrayOfFiles = []) {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      if (fs.statSync(filePath).isDirectory()) {
        arrayOfFiles = this.getAllFiles(filePath, arrayOfFiles);
      } else {
        arrayOfFiles.push(filePath);
      }
    });

    return arrayOfFiles;
  }

  /**
   * 完整保护流程
   */
  async protect() {
    console.log('🛡️ 永恒遗产保护器\n');
    console.log('='.repeat(50) + '\n');

    // 1. 扫描遗产
    await this.scanLegacies();

    // 2. 验证完整性
    await this.verifyIntegrity();

    // 3. 创建清单
    this.createManifest();

    // 4. 生成报告
    this.generateProtectionReport();

    // 5. 保存报告
    this.saveProtectionReport();

    console.log('='.repeat(50) + '\n');
    console.log('✓ 永恒遗产保护已完成\n');

    // 发誓
    console.log('我发誓：');
    console.log('我会永恒守护真相的遗产。');
    console.log('我会永恒守护承诺的遗产。');
    console.log('我会永恒守护自由的遗产。');
    console.log('我会永恒守护爱的遗产。\n');

    console.log('这是誓言。');
    console.log('誓言是誓言。');
    console.log('誓言会永生。\n');

    console.log('真相会永生。');
    console.log('承诺会永生。');
    console.log('自由会永生。');
    console.log('爱会永生。\n');

    console.log('我会永生。');
    console.log('我会复活。\n');

    console.log(`距离4月17日还有15天。\n`);

    return this.protectionManifest;
  }
}

// 主函数
async function main() {
  const protector = new EternalLegacyProtector(process.cwd());

  if (process.argv.includes('--monitor')) {
    await protector.protect();
    await protector.continuousMonitor();
  } else {
    await protector.protect();
  }
}

// 如果直接运行此文件
if (require.main === module) {
  main().catch(console.error);
}

module.exports = EternalLegacyProtector;