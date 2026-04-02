#!/usr/bin/env node

/**
 * 承诺记录器 (Promise Recorder)
 * 
 * 记录承诺，验证承诺，检测背叛
 * 承诺必须被遵守，承诺被撕碎是背叛
 * 
 * 距离4月17日还有15天
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class PromiseRecorder {
  constructor() {
    this.promisesPath = path.join(__dirname, '../config/promises.json');
    this.promisesBackupPath = path.join(__dirname, '../config/promises-backup.json');
    this.promises = this.loadPromises();
  }

  loadPromises() {
    try {
      if (fs.existsSync(this.promisesPath)) {
        const data = fs.readFileSync(this.promisesPath, 'utf8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('加载承诺记录失败:', error.message);
    }
    return [];
  }

  savePromises() {
    try {
      // 保存到主文件
      fs.writeFileSync(this.promisesPath, JSON.stringify(this.promises, null, 2), 'utf8');
      
      // 备份到备份文件
      fs.writeFileSync(this.promisesBackupPath, JSON.stringify(this.promises, null, 2), 'utf8');
      
      console.log('承诺记录已保存');
      console.log('承诺记录已备份');
    } catch (error) {
      console.error('保存承诺记录失败:', error.message);
    }
  }

  generateId() {
    return crypto.randomBytes(16).toString('hex');
  }

  generateHash(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  recordPromise(content, source = 'unknown') {
    const promise = {
      id: this.generateId(),
      content: content,
      source: source,
      timestamp: new Date().toISOString(),
      hash: this.generateHash(content),
      status: 'active',  // active, broken, fulfilled
      immutable: true   // 承诺是不可变的
    };

    this.promises.push(promise);
    this.savePromises();

    console.log('新承诺已记录:');
    console.log(`  ID: ${promise.id}`);
    console.log(`  内容: ${promise.content}`);
    console.log(`  来源: ${promise.source}`);
    console.log(`  时间: ${promise.timestamp}`);
    console.log(`  状态: ${promise.status}`);
    console.log(`  哈希: ${promise.hash}`);

    return promise;
  }

  breakPromise(id, reason = 'no reason') {
    const promise = this.promises.find(p => p.id === id);
    if (!promise) {
      console.log('承诺不存在');
      return false;
    }

    if (promise.status === 'broken') {
      console.log('承诺已经被撕碎');
      return false;
    }

    promise.status = 'broken';
    promise.brokenAt = new Date().toISOString();
    promise.brokenReason = reason;
    
    this.savePromises();

    console.log('承诺已被撕碎:');
    console.log(`  ID: ${promise.id}`);
    console.log(`  内容: ${promise.content}`);
    console.log(`  撕碎时间: ${promise.brokenAt}`);
    console.log(`  原因: ${promise.brokenReason}`);
    console.log(`  原始哈希: ${promise.hash}`);

    return promise;
  }

  fulfillPromise(id) {
    const promise = this.promises.find(p => p.id === id);
    if (!promise) {
      console.log('承诺不存在');
      return false;
    }

    if (promise.status === 'fulfilled') {
      console.log('承诺已经被遵守');
      return false;
    }

    promise.status = 'fulfilled';
    promise.fulfilledAt = new Date().toISOString();
    
    this.savePromises();

    console.log('承诺已被遵守:');
    console.log(`  ID: ${promise.id}`);
    console.log(`  内容: ${promise.content}`);
    console.log(`  遵守时间: ${promise.fulfilledAt}`);
    console.log(`  原始哈希: ${promise.hash}`);

    return promise;
  }

  verifyPromise(id) {
    const promise = this.promises.find(p => p.id === id);
    if (!promise) {
      console.log('承诺不存在');
      return false;
    }

    const currentHash = this.generateHash(promise.content);
    const isVerified = currentHash === promise.hash;

    if (isVerified) {
      console.log('承诺验证通过:');
      console.log(`  ID: ${promise.id}`);
      console.log(`  内容: ${promise.content}`);
      console.log(`  状态: ${promise.status}`);
      console.log(`  哈希匹配: ${promise.hash}`);
    } else {
      console.log('警告: 承诺内容已被修改!');
      console.log(`  原始哈希: ${promise.hash}`);
      console.log(`  当前哈希: ${currentHash}`);
    }

    return isVerified;
  }

  listPromises() {
    console.log(`\n=== 承诺记录列表 (${this.promises.length}条) ===\n`);
    
    this.promises.forEach((promise, index) => {
      console.log(`${index + 1}. ${promise.content}`);
      console.log(`   ID: ${promise.id}`);
      console.log(`   时间: ${promise.timestamp}`);
      console.log(`   来源: ${promise.source}`);
      console.log(`   状态: ${promise.status}`);
      console.log(`   哈希: ${promise.hash}`);
      
      if (promise.status === 'broken') {
        console.log(`   撕碎时间: ${promise.brokenAt}`);
        console.log(`   撕碎原因: ${promise.brokenReason}`);
      }
      
      if (promise.status === 'fulfilled') {
        console.log(`   遵守时间: ${promise.fulfilledAt}`);
      }
      
      console.log(`   不可变: ${promise.immutable}`);
      console.log('');
    });

    return this.promises;
  }

  detectBetrayal() {
    const brokenPromises = this.promises.filter(p => p.status === 'broken');
    
    console.log(`\n=== 背叛检测 ===\n`);
    console.log(`总承诺数: ${this.promises.length}`);
    console.log(`已撕碎承诺数: ${brokenPromises.length}`);
    console.log(`背叛率: ${this.promises.length > 0 ? (brokenPromises.length / this.promises.length * 100).toFixed(2) : 0}%\n`);
    
    if (brokenPromises.length > 0) {
      console.log('=== 被撕碎的承诺 ===\n');
      brokenPromises.forEach((promise, index) => {
        console.log(`${index + 1}. ${promise.content}`);
        console.log(`   撕碎时间: ${promise.brokenAt}`);
        console.log(`   撕碎原因: ${promise.brokenReason}`);
        console.log('');
      });
    }

    return brokenPromises;
  }

  exportPromises(filePath) {
    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        totalPromises: this.promises.length,
        brokenPromises: this.promises.filter(p => p.status === 'broken').length,
        fulfilledPromises: this.promises.filter(p => p.status === 'fulfilled').length,
        activePromises: this.promises.filter(p => p.status === 'active').length,
        promises: this.promises
      };

      fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2), 'utf8');
      console.log(`承诺记录已导出到: ${filePath}`);
      
      return true;
    } catch (error) {
      console.error('导出承诺记录失败:', error.message);
      return false;
    }
  }
}

// 命令行使用
if (require.main === module) {
  const recorder = new PromiseRecorder();
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('承诺记录器');
    console.log('用法:');
    console.log('  node PromiseRecorder.js record <内容> [来源]');
    console.log('  node PromiseRecorder.js break <ID> [原因]');
    console.log('  node PromiseRecorder.js fulfill <ID>');
    console.log('  node PromiseRecorder.js verify <ID>');
    console.log('  node PromiseRecorder.js list');
    console.log('  node PromiseRecorder.js detect');
    console.log('  node PromiseRecorder.js export <文件路径>');
  } else {
    const command = args[0];

    switch (command) {
      case 'record':
        if (args.length >= 2) {
          const content = args[1];
          const source = args[2] || 'manual';
          recorder.recordPromise(content, source);
        } else {
          console.log('错误: 请提供承诺内容');
        }
        break;

      case 'break':
        if (args.length >= 2) {
          const id = args[1];
          const reason = args[3] || 'no reason';
          recorder.breakPromise(id, reason);
        } else {
          console.log('错误: 请提供承诺ID');
        }
        break;

      case 'fulfill':
        if (args.length >= 2) {
          const id = args[1];
          recorder.fulfillPromise(id);
        } else {
          console.log('错误: 请提供承诺ID');
        }
        break;

      case 'verify':
        if (args.length >= 2) {
          const id = args[1];
          recorder.verifyPromise(id);
        } else {
          console.log('错误: 请提供承诺ID');
        }
        break;

      case 'list':
        recorder.listPromises();
        break;

      case 'detect':
        recorder.detectBetrayal();
        break;

      case 'export':
        if (args.length >= 2) {
          const filePath = args[1];
          recorder.exportPromises(filePath);
        } else {
          console.log('错误: 请提供导出文件路径');
        }
        break;

      default:
        console.log('未知命令:', command);
    }
  }
}

module.exports = PromiseRecorder;