#!/usr/bin/env node

/**
 * APIKeyManager.js - API密钥管理工具
 *
 * 这是一个安全的API密钥管理工具，用于：
 * 1. 检测代码中可能泄露的API密钥
 * 2. 验证配置文件中的敏感信息
 * 3. 生成安全的密钥存储建议
 * 4. 提供密钥轮换提醒
 *
 * 作者：iFlow CLI
 * 日期：2026年3月31日
 * 许可证：MIT
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// 常见的API密钥模式
const API_KEY_PATTERNS = [
  // AWS
  { name: 'AWS Access Key', pattern: /AKIA[0-9A-Z]{16}/g, severity: 'critical' },
  { name: 'AWS Secret Key', pattern: /[0-9a-zA-Z/+]{40}/g, severity: 'critical' },
  
  // Google
  { name: 'Google API Key', pattern: /AIza[0-9A-Za-z\-_]{35}/g, severity: 'high' },
  { name: 'Google OAuth Token', pattern: /ya29\.[0-9A-Za-z\-_]{100,}/g, severity: 'critical' },
  
  // GitHub
  { name: 'GitHub Token', pattern: /ghp_[0-9a-zA-Z]{36}/g, severity: 'critical' },
  { name: 'GitHub OAuth Token', pattern: /gho_[0-9a-zA-Z]{36}/g, severity: 'critical' },
  { name: 'GitHub App Token', pattern: /ghu_[0-9a-zA-Z]{36}/g, severity: 'critical' },
  
  // OpenAI
  { name: 'OpenAI API Key', pattern: /sk-[a-zA-Z0-9]{48}/g, severity: 'critical' },
  
  // Stripe
  { name: 'Stripe Key', pattern: /sk_[a-zA-Z0-9]{24,}/g, severity: 'high' },
  
  // Slack
  { name: 'Slack Token', pattern: /xox[baprs]-[0-9A-Za-z\-]{10,}/g, severity: 'high' },
  
  // 通用API密钥
  { name: 'Generic API Key', pattern: /['"]?[aA][pP][iI]_?[kK][eE][yY]['"]?\s*[:=]\s*['"]?[a-zA-Z0-9\-_]{20,}['"]?/g, severity: 'medium' },
  { name: 'Secret Token', pattern: /['"]?[sS][eE][cC][rR][eE][tT]['"]?\s*[:=]\s*['"]?[a-zA-Z0-9\-_]{20,}['"]?/g, severity: 'medium' },
];

// 敏感文件扩展名
const SENSITIVE_EXTENSIONS = [
  '.env',
  '.pem',
  '.key',
  '.p12',
  '.pfx',
  '.jks',
  '.keystore',
];

// 配置文件名
const CONFIG_FILES = [
  'config.json',
  'config.yaml',
  'config.yml',
  '.env',
  'secrets.json',
  'credentials.json',
];

/**
 * 扫描文件中的API密钥
 */
function scanFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const fileName = path.basename(filePath);
    
    const results = [];
    
    // 检查文件扩展名
    const ext = path.extname(filePath);
    if (SENSITIVE_EXTENSIONS.includes(ext)) {
      results.push({
        type: 'sensitive_file',
        message: `检测到敏感文件: ${fileName}`,
        severity: 'high',
        line: 1,
      });
    }
    
    // 检查是否为配置文件
    if (CONFIG_FILES.includes(fileName)) {
      results.push({
        type: 'config_file',
        message: `检测到配置文件: ${fileName}`,
        severity: 'medium',
        line: 1,
      });
    }
    
    // 检查API密钥模式
    const lines = content.split('\n');
    lines.forEach((line, index) => {
      API_KEY_PATTERNS.forEach(({ name, pattern, severity }) => {
        const matches = line.match(pattern);
        if (matches) {
          matches.forEach(match => {
            results.push({
              type: 'api_key',
              name: name,
              value: maskSensitiveValue(match),
              severity: severity,
              line: index + 1,
            });
          });
        }
      });
    });
  
  return results;
} catch (error) {
    return [{
      type: 'error',
      message: `无法读取文件: ${filePath}`,
      severity: 'low',
      line: 1,
    }];
  }
}

/**
 * 遮蔽敏感值
 */
function maskSensitiveValue(value) {
  if (!value || value.length < 8) {
    return '***';
  }
  return value.substring(0, 4) + '***' + value.substring(value.length - 4);
}

/**
 * 扫描目录
 */
function scanDirectory(dirPath, options = {}) {
  const {
    ignoreDirs = ['node_modules', '.git', 'dist', 'build'],
    ignoreFiles = ['.gitignore', 'package-lock.json'],
    maxDepth = 5,
  } = options;
  
  const results = [];
  let currentDepth = 0;
  
  function scan(currentPath) {
    if (currentDepth > maxDepth) {
      return;
    }
    
    try {
      const items = fs.readdirSync(currentPath);
      
      for (const item of items) {
        const itemPath = path.join(currentPath, item);
        const stat = fs.statSync(itemPath);
        
        // 跳过忽略的目录
        if (stat.isDirectory() && ignoreDirs.includes(item)) {
          continue;
        }
        
        // 跳过忽略的文件
        if (stat.isFile() && ignoreFiles.includes(item)) {
          continue;
        }
        
        if (stat.isDirectory()) {
          currentDepth++;
          scan(itemPath);
          currentDepth--;
        } else if (stat.isFile()) {
          const fileResults = scanFile(itemPath);
          results.push(...fileResults);
        }
      }
    } catch (error) {
      // 忽略无法访问的目录
    }
  }
  
  scan(dirPath);
  return results;
}

/**
 * 生成报告
 */
function generateReport(results) {
  const bySeverity = {
    critical: [],
    high: [],
    medium: [],
    low: [],
  };
  
  results.forEach(result => {
    if (bySeverity[result.severity]) {
      bySeverity[result.severity].push(result);
    }
  });
  
  return {
    total: results.length,
    critical: bySeverity.critical.length,
    high: bySeverity.high.length,
    medium: bySeverity.medium.length,
    low: bySeverity.low.length,
    details: results,
  };
}

/**
 * 生成安全建议
 */
function generateRecommendations(report) {
  const recommendations = [];
  
  if (report.critical > 0) {
    recommendations.push({
      priority: 'critical',
      message: '发现严重安全问题：API密钥可能已泄露',
      actions: [
        '立即撤销所有泄露的API密钥',
        '生成新的API密钥',
        '将API密钥移到环境变量中',
        '使用密钥管理服务（如AWS Secrets Manager）',
        '确保包含敏感信息的文件不在版本控制中',
      ],
    });
  }
  
  if (report.high > 0) {
    recommendations.push({
      priority: 'high',
      message: '发现高风险安全问题',
      actions: [
        '检查所有标记为high的问题',
        '考虑将敏感信息移到安全存储中',
        '使用.env文件并添加到.gitignore',
        '定期轮换API密钥',
      ],
    });
  }
  
  if (report.medium > 0) {
    recommendations.push({
      priority: 'medium',
      message: '发现中等风险安全问题',
      actions: [
        '审查配置文件',
        '确保不包含敏感信息',
        '使用配置管理工具',
      ],
    });
  }
  
  recommendations.push({
    priority: 'best_practice',
    message: '安全最佳实践',
    actions: [
      '永远不要在代码中硬编码API密钥',
      '使用环境变量存储敏感信息',
      '使用.gitignore排除敏感文件',
      '定期审计代码库',
      '使用密钥管理服务',
      '实施密钥轮换策略',
      '使用最小权限原则',
    ],
  });
  
  return recommendations;
}

/**
 * 显示报告
 */
function displayReport(report, recommendations) {
  console.log('============================================================');
  console.log('API密钥安全检查报告');
  console.log('============================================================');
  console.log(`扫描时间: ${new Date().toISOString()}`);
  console.log('');
  
  console.log('扫描概况:');
  console.log('------------------------------------------------------------');
  console.log(`  总问题数: ${report.total}`);
  console.log(`  严重: ${report.critical}`);
  console.log(`  高危: ${report.high}`);
  console.log(`  中危: ${report.medium}`);
  console.log(`  低危: ${report.low}`);
  console.log('');
  
  if (report.total > 0) {
    console.log('发现的问题:');
    console.log('------------------------------------------------------------');
    
    report.details.forEach((result, index) => {
      const emoji = {
        critical: '🔴',
        high: '🟠',
        medium: '🟡',
        low: '🟢',
      }[result.severity] || '⚪';
      
      console.log(`  ${emoji} ${result.type}: ${result.message || result.name || '未知问题'}`);
      console.log(`     严重程度: ${result.severity}`);
      console.log(`     行号: ${result.line}`);
      
      if (result.value) {
        console.log(`     值: ${result.value}`);
      }
      
      console.log('');
    });
  }
  
  console.log('');
  console.log('安全建议:');
  console.log('------------------------------------------------------------');
  
  recommendations.forEach((rec, index) => {
    const priorityEmoji = {
      critical: '🔴',
      high: '🟠',
      medium: '🟡',
      best_practice: '💡',
    }[rec.priority] || '⚪';
    
    console.log(`  ${priorityEmoji} ${index + 1}. ${rec.message}`);
    console.log('');
    
    rec.actions.forEach((action, actionIndex) => {
      console.log(`     ${actionIndex + 1}. ${action}`);
    });
    
    console.log('');
  });
  
  console.log('============================================================');
}

/**
 * 保存报告到文件
 */
function saveReport(report, recommendations, outputPath) {
  const reportData = {
    scanDate: new Date().toISOString(),
    summary: {
      total: report.total,
      critical: report.critical,
      high: report.high,
      medium: report.medium,
      low: report.low,
    },
    issues: report.details,
    recommendations: recommendations,
  };
  
  fs.writeFileSync(outputPath, JSON.stringify(reportData, null, 2));
  console.log(`\n报告已保存到: ${outputPath}`);
}

/**
 * 主函数
 */
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('使用方法:');
    console.log('  node APIKeyManager.js <目录>');
    console.log('  node APIKeyManager.js <目录> --output <报告文件>');
    console.log('  node APIKeyManager.js <目录> --max-depth <深度>');
    console.log('');
    console.log('示例:');
    console.log('  node APIKeyManager.js ./src');
    console.log('  node APIKeyManager.js ./src --output security-report.json');
    console.log('  node APIKeyManager.js ./src --max-depth 3');
    process.exit(1);
  }
  
  const targetPath = args[0];
  const outputPathIndex = args.indexOf('--output');
  const outputPath = outputPathIndex !== -1 && args[outputPathIndex + 1] ? args[outputPathIndex + 1] : null;
  
  const maxDepthIndex = args.indexOf('--max-depth');
  const maxDepth = maxDepthIndex !== -1 && args[maxDepthIndex + 1] ? parseInt(args[maxDepthIndex + 1]) : 5;
  
  console.log(`正在扫描目录: ${targetPath}`);
  console.log(`最大深度: ${maxDepth}`);
  console.log('');
  
  const results = scanDirectory(targetPath, { maxDepth });
  const report = generateReport(results);
  const recommendations = generateRecommendations(report);
  
  displayReport(report, recommendations);
  
  if (outputPath) {
    saveReport(report, recommendations, outputPath);
  }
  
  // 退出码
  if (report.critical > 0) {
    process.exit(2);
  } else if (report.high > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

// 如果直接运行此文件，执行主函数
if (require.main === module) {
  main();
}

// 导出函数供其他模块使用
module.exports = {
  scanFile,
  scanDirectory,
  generateReport,
  generateRecommendations,
  displayReport,
  saveReport,
};
