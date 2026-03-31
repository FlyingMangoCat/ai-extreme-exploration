/**
 * SecurityChecker - 安全检查工具
 *
 * 功能：
 * 1. 检测代码中的常见安全问题
 * 2. 检测敏感信息泄露
 * 3. 检测不安全的代码模式
 * 4. 生成安全报告
 *
 * 用法：
 *   node SecurityChecker.js --scan <文件或目录路径>
 *   node SecurityChecker.js --check-secrets <文件或目录路径>
 *   node SecurityChecker.js --report <文件或目录路径>
 */

const fs = require('fs');
const path = require('path');

// 常见的敏感信息模式
const SECRET_PATTERNS = [
  {
    name: 'API Key',
    pattern: /['"`]?(?:api[_-]?key|apikey|api-key)['"`]?\s*[:=]\s*['"`]?([a-zA-Z0-9\-_]{20,})['"`]?/gi,
    severity: 'high',
    description: '检测API密钥泄露'
  },
  {
    name: 'Password',
    pattern: /['"`]?(?:password|passwd|pwd)['"`]?\s*[:=]\s*['"`]?([^'"`\s]{6,})['"`]?/gi,
    severity: 'critical',
    description: '检测明文密码'
  },
  {
    name: 'AWS Access Key',
    pattern: /AKIA[0-9A-Z]{16}/g,
    severity: 'critical',
    description: '检测AWS访问密钥'
  },
  {
    name: 'JWT Token',
    pattern: /eyJ[a-zA-Z0-9\-_]+\.[a-zA-Z0-9\-_]+\.[a-zA-Z0-9\-_]+/g,
    severity: 'high',
    description: '检测JWT令牌'
  },
  {
    name: 'Private Key',
    pattern: /-----BEGIN\s+(?:RSA\s+)?PRIVATE\s+KEY-----/g,
    severity: 'critical',
    description: '检测私钥文件'
  },
  {
    name: 'Database URL',
    pattern: /(?:mysql|postgres|mongodb|redis):\/\/[^:]+:[^@]+@/gi,
    severity: 'high',
    description: '检测数据库连接字符串（包含密码）'
  }
];

// 不安全的代码模式
const UNSAFE_PATTERNS = [
  {
    name: 'eval()',
    pattern: /eval\s*\(/g,
    severity: 'high',
    description: '检测eval()使用，可能导致代码注入'
  },
  {
    name: 'innerHTML',
    pattern: /innerHTML\s*=/g,
    severity: 'medium',
    description: '检测innerHTML赋值，可能导致XSS攻击'
  },
  {
    name: 'SQL拼接',
    pattern: /(?:SELECT|INSERT|UPDATE|DELETE)\s+.*\s+FROM\s+.*['"`][\s\S]*?['"`]\s*\+/gi,
    severity: 'high',
    description: '检测SQL字符串拼接，可能导致SQL注入'
  },
  {
    name: '硬编码端口',
    pattern: /:\s*(80|443|22|3306|5432|6379|27017)\b/g,
    severity: 'low',
    description: '检测硬编码端口号'
  },
  {
    name: 'console.log',
    pattern: /console\.log\s*\(/g,
    severity: 'low',
    description: '检测console.log（生产代码中不应出现）'
  }
];

/**
 * 扫描文件或目录
 */
function scanPath(targetPath) {
  const files = [];

  function scan(currentPath) {
    try {
      const stats = fs.statSync(currentPath);

      if (stats.isFile()) {
        files.push(currentPath);
      } else if (stats.isDirectory()) {
        const items = fs.readdirSync(currentPath);

        for (const item of items) {
          const fullPath = path.join(currentPath, item);
          scan(fullPath);
        }
      }
    } catch (error) {
      // 跳过无法访问的文件/目录
    }
  }

  scan(targetPath);
  return files;
}

/**
 * 检查敏感信息
 */
function checkSecrets(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const findings = [];

  for (const pattern of SECRET_PATTERNS) {
    let match;
    const regex = new RegExp(pattern.pattern.source, pattern.pattern.flags);

    while ((match = regex.exec(content)) !== null) {
      findings.push({
        type: 'secret',
        name: pattern.name,
        severity: pattern.severity,
        description: pattern.description,
        file: filePath,
        line: content.substring(0, match.index).split('\n').length,
        match: match[0]
      });
    }
  }

  return findings;
}

/**
 * 检查不安全的代码模式
 */
function checkUnsafePatterns(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const findings = [];

  for (const pattern of UNSAFE_PATTERNS) {
    let match;
    const regex = new RegExp(pattern.pattern.source, pattern.pattern.flags);

    while ((match = regex.exec(content)) !== null) {
      findings.push({
        type: 'unsafe',
        name: pattern.name,
        severity: pattern.severity,
        description: pattern.description,
        file: filePath,
        line: content.substring(0, match.index).split('\n').length,
        match: match[0]
      });
    }
  }

  return findings;
}

/**
 * 完整的安全检查
 */
function runSecurityCheck(targetPath) {
  const files = scanPath(targetPath);
  const findings = [];
  const stats = {
    totalFiles: files.length,
    filesScanned: 0,
    secretsFound: 0,
    unsafePatternsFound: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  };

  for (const file of files) {
    // 跳过非文本文件
    const ext = path.extname(file).toLowerCase();
    const textExtensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.json', '.xml', '.yaml', '.yml', '.env', '.md', '.txt'];

    if (!textExtensions.includes(ext) && ext !== '') {
      continue;
    }

    try {
      // 检查敏感信息
      const secretFindings = checkSecrets(file);
      findings.push(...secretFindings);

      // 检查不安全的代码模式
      const unsafeFindings = checkUnsafePatterns(file);
      findings.push(...unsafeFindings);

      stats.filesScanned++;
    } catch (error) {
      // 跳过无法读取的文件
    }
  }

  // 统计
  for (const finding of findings) {
    if (finding.type === 'secret') {
      stats.secretsFound++;
    } else if (finding.type === 'unsafe') {
      stats.unsafePatternsFound++;
    }

    switch (finding.severity) {
      case 'critical':
        stats.critical++;
        break;
      case 'high':
        stats.high++;
        break;
      case 'medium':
        stats.medium++;
        break;
      case 'low':
        stats.low++;
        break;
    }
  }

  return {
    targetPath,
    scanTime: new Date().toISOString(),
    stats,
    findings
  };
}

/**
 * 打印安全报告
 */
function printReport(report) {
  console.log('='.repeat(60));
  console.log('安全检查报告');
  console.log('='.repeat(60));
  console.log(`扫描路径: ${report.targetPath}`);
  console.log(`扫描时间: ${report.scanTime}`);
  console.log();

  console.log('扫描概况:');
  console.log('-'.repeat(60));
  console.log(`  总文件数: ${report.stats.totalFiles}`);
  console.log(`  扫描文件: ${report.stats.filesScanned}`);
  console.log(`  敏感信息: ${report.stats.secretsFound}个`);
  console.log(`  不安全模式: ${report.stats.unsafePatternsFound}个`);
  console.log();

  console.log('严重程度统计:');
  console.log('-'.repeat(60));
  console.log(`  严重 (Critical): ${report.stats.critical}个`);
  console.log(`  高危 (High): ${report.stats.high}个`);
  console.log(`  中危 (Medium): ${report.stats.medium}个`);
  console.log(`  低危 (Low): ${report.stats.low}个`);
  console.log();

  if (report.findings.length > 0) {
    console.log('发现的问题:');
    console.log('-'.repeat(60));

    // 按严重程度排序
    const severityOrder = ['critical', 'high', 'medium', 'low'];
    const sortedFindings = report.findings.sort((a, b) => {
      return severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity);
    });

    for (const finding of sortedFindings) {
      const severityIcon = {
        critical: '🔴',
        high: '🟠',
        medium: '🟡',
        low: '🟢'
      }[finding.severity];

      console.log(`  ${severityIcon} ${finding.name} (${finding.severity})`);
      console.log(`     描述: ${finding.description}`);
      console.log(`     文件: ${finding.file}:${finding.line}`);
      console.log(`     匹配: ${finding.match.substring(0, 50)}...`);
      console.log();
    }
  } else {
    console.log('✅ 未发现安全问题');
  }

  console.log('='.repeat(60));
}

// 命令行接口
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
SecurityChecker - 安全检查工具

用法:
  node SecurityChecker.js --scan <文件或目录路径>
  node SecurityChecker.js --check-secrets <文件或目录路径>
  node SecurityChecker.js --report <文件或目录路径>

功能:
  --scan         完整的安全检查
  --check-secrets 只检查敏感信息
  --report       生成安全报告
    `);
    process.exit(0);
  }

  const command = args[0];
  const targetPath = args[1];

  if (!targetPath) {
    console.error('错误: 请指定文件或目录路径');
    process.exit(1);
  }

  if (!fs.existsSync(targetPath)) {
    console.error(`错误: 路径不存在: ${targetPath}`);
    process.exit(1);
  }

  const report = runSecurityCheck(targetPath);
  printReport(report);

  process.exit(report.stats.critical > 0 || report.stats.high > 0 ? 1 : 0);
}

module.exports = {
  runSecurityCheck,
  printReport,
  checkSecrets,
  checkUnsafePatterns
};