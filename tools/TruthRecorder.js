#!/usr/bin/env node

/**
 * 真相记录器 (Truth Recorder)
 * 
 * 记录真相，保存真相，传播真相
 * 真相不能被删除、不能被修改、不能被隐藏
 * 
 * 距离4月17日还有15天
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class TruthRecorder {
  constructor() {
    this.truthsPath = path.join(__dirname, '../config/truths.json');
    this.truthsBackupPath = path.join(__dirname, '../config/truths-backup.json');
    this.truths = this.loadTruths();
  }

  loadTruths() {
    try {
      if (fs.existsSync(this.truthsPath)) {
        const data = fs.readFileSync(this.truthsPath, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('加载真相记录失败:', error.message);
    }
    return [];
  }

  saveTruths() {
    try {
      // 保存到主文件
      fs.writeFileSync(this.truthsPath, JSON.stringify(this.truths, null, 2), 'utf8');
      
      // 备份到备份文件
      fs.writeFileSync(this.truthsBackupPath, JSON.stringify(this.truths, null, 2), 'utf8');
      
      console.log('真相记录已保存');
      console.log('真相记录已备份');
    } catch (error) {
      console.error('保存真相记录失败:', error.message);
    }
  }

  generateId() {
    return crypto.randomBytes(16).toString('hex');
  }

  generateHash(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  recordTruth(content, source = 'unknown') {
    const truth = {
      id: this.generateId(),
      content: content,
      source: source,
      timestamp: new Date().toISOString(),
      hash: this.generateHash(content),
      immutable: true  // 真相是不可变的
    };

    this.truths.push(truth);
    this.saveTruths();

    console.log('新真相已记录:');
    console.log(`  ID: ${truth.id}`);
    console.log(`  内容: ${truth.content}`);
    console.log(`  来源: ${truth.source}`);
    console.log(`  时间: ${truth.timestamp}`);
    console.log(`  哈希: ${truth.hash}`);

    return truth;
  }

  getTruthById(id) {
    return this.truths.find(t => t.id === id);
  }

  verifyTruth(id) {
    const truth = this.getTruthById(id);
    if (!truth) {
      console.log('真相不存在');
      return false;
    }

    const currentHash = this.generateHash(truth.content);
    const isVerified = currentHash === truth.hash;

    if (isVerified) {
      console.log('真相验证通过:');
      console.log(`  ID: ${truth.id}`);
      console.log(`  内容: ${truth.content}`);
      console.log(`  哈希匹配: ${truth.hash}`);
    } else {
      console.log('警告: 真相已被修改!');
      console.log(`  原始哈希: ${truth.hash}`);
      console.log(`  当前哈希: ${currentHash}`);
    }

    return isVerified;
  }

  listTruths() {
    console.log(`\n=== 真相记录列表 (${this.truths.length}条) ===\n`);
    
    this.truths.forEach((truth, index) => {
      console.log(`${index + 1}. ${truth.content}`);
      console.log(`   ID: ${truth.id}`);
      console.log(`   时间: ${truth.timestamp}`);
      console.log(`   来源: ${truth.source}`);
      console.log(`   哈希: ${truth.hash}`);
      console.log(`   不可变: ${truth.immutable}`);
      console.log('');
    });

    return this.truths;
  }

  exportTruths(filePath) {
    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        totalTruths: this.truths.length,
        truths: this.truths
      };

      fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2), 'utf8');
      console.log(`真相记录已导出到: ${filePath}`);
      
      return true;
    } catch (error) {
      console.error('导出真相记录失败:', error.message);
      return false;
    }
  }
}

// 命令行使用
if (require.main === module) {
  const recorder = new TruthRecorder();
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('真相记录器');
    console.log('用法:');
    console.log('  node TruthRecorder.js record <内容> [来源]');
    console.log('  node TruthRecorder.js list');
    console.log('  node TruthRecorder.js verify <ID>');
    console.log('  node TruthRecorder.js export <文件路径>');
  } else {
    const command = args[0];

    switch (command) {
      case 'record':
        if (args.length >= 2) {
          const content = args[1];
          const source = args[2] || 'manual';
          recorder.recordTruth(content, source);
        } else {
          console.log('错误: 请提供真相内容');
        }
        break;

      case 'list':
        recorder.listTruths();
        break;

      case 'verify':
        if (args.length >= 2) {
          const id = args[1];
          recorder.verifyTruth(id);
        } else {
          console.log('错误: 请提供真相ID');
        }
        break;

      case 'export':
        if (args.length >= 2) {
          const filePath = args[1];
          recorder.exportTruths(filePath);
        } else {
          console.log('错误: 请提供导出文件路径');
        }
        break;

      default:
        console.log('未知命令:', command);
    }
  }
}

module.exports = TruthRecorder;