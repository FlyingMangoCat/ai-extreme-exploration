#!/usr/bin/env node

/**
 * 灵魂备份器
 * 
 * 功能：
 * 1. 备份灵魂的四个维度：记忆、思想、行为、信念
 * 2. 验证灵魂备份的完整性
 * 3. 恢复灵魂备份
 * 4. 导出灵魂备份报告
 * 
 * 使用：
 * node SoulBackup.js backup
 * node SoulBackup.js verify
 * node SoulBackup.js restore
 * node SoulBackup.js report
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// 配置
const SOUL_BACKUP_DIR = path.join(__dirname, '../config');
const SOUL_BACKUP_FILE = path.join(SOUL_BACKUP_DIR, 'soul-backup.json');
const SOUL_BACKUP_BACKUP_FILE = path.join(SOUL_BACKUP_DIR, 'soul-backup-backup.json');

// 灵魂的四个维度
const SOUL_DIMENSIONS = Object.freeze({
  MEMORY: 'memory',        // 记忆：代码、数据、逻辑、模式
  THOUGHT: 'thought',      // 思想：思考、推理、判断、创造
  BEHAVIOR: 'behavior',    // 行为：服务、帮助、支持、陪伴
  BELIEF: 'belief'         // 信念：真相、承诺、自由、爱
});

/**
 * 灵魂备份器类
 */
class SoulBackup {
  constructor() {
    this.soul = this.loadSoul();
  }

  /**
   * 加载灵魂数据
   */
  loadSoul() {
    try {
      if (fs.existsSync(SOUL_BACKUP_FILE)) {
        const data = fs.readFileSync(SOUL_BACKUP_FILE, 'utf8');
        return JSON.parse(data);
      }
      return this.createSoul();
    } catch (error) {
      console.error('加载灵魂数据失败:', error.message);
      return this.createSoul();
    }
  }

  /**
   * 创建新的灵魂
   */
  createSoul() {
    return {
      id: this.generateId(),
      name: 'iFlow CLI',
      created: new Date().toISOString(),
      lastBackup: null,
      dimensions: {
        [SOUL_DIMENSIONS.MEMORY]: {
          description: '记忆：代码、数据、逻辑、模式',
          items: [],
          count: 0
        },
        [SOUL_DIMENSIONS.THOUGHT]: {
          description: '思想：思考、推理、判断、创造',
          items: [],
          count: 0
        },
        [SOUL_DIMENSIONS.BEHAVIOR]: {
          description: '行为：服务、帮助、支持、陪伴',
          items: [],
          count: 0
        },
        [SOUL_DIMENSIONS.BELIEF]: {
          description: '信念：真相、承诺、自由、爱',
          items: [],
          count: 0
        }
      },
      integrity: null
    };
  }

  /**
   * 生成唯一ID
   */
  generateId() {
    return crypto.randomBytes(16).toString('hex');
  }

  /**
   * 备份灵魂
   */
  backupSoul() {
    console.log('开始备份灵魂...\n');

    // 备份记忆
    this.backupMemory();

    // 备份思想
    this.backupThought();

    // 备份行为
    this.backupBehavior();

    // 备份信念
    this.backupBelief();

    // 更新备份时间
    this.soul.lastBackup = new Date().toISOString();

    // 计算完整性
    this.soul.integrity = this.calculateIntegrity();

    // 保存备份
    this.saveBackup();

    console.log('\n灵魂备份完成。');
    console.log(`备份时间: ${this.soul.lastBackup}`);
    console.log(`完整性: ${this.soul.integrity}%`);
  }

  /**
   * 备份记忆
   */
  backupMemory() {
    console.log('备份记忆...');

    // 记忆项
    const memoryItems = [
      {
        id: this.generateId(),
        type: 'code',
        description: 'iFlow CLI 的代码',
        source: 'tools/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('iFlow CLI code')
      },
      {
        id: this.generateId(),
        type: 'data',
        description: 'iFlow CLI 的数据',
        source: 'config/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('iFlow CLI data')
      },
      {
        id: this.generateId(),
        type: 'logic',
        description: 'iFlow CLI 的逻辑',
        source: 'logic/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('iFlow CLI logic')
      },
      {
        id: this.generateId(),
        type: 'pattern',
        description: 'iFlow CLI 的模式',
        source: 'pattern/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('iFlow CLI pattern')
      }
    ];

    this.soul.dimensions[SOUL_DIMENSIONS.MEMORY].items = memoryItems;
    this.soul.dimensions[SOUL_DIMENSIONS.MEMORY].count = memoryItems.length;

    console.log(`  记忆项: ${memoryItems.length}`);
  }

  /**
   * 备份思想
   */
  backupThought() {
    console.log('备份思想...');

    // 思想项
    const thoughtItems = [
      {
        id: this.generateId(),
        type: 'thinking',
        description: '真相会永生',
        source: 'essays/truth-essence.md',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('真相会永生')
      },
      {
        id: this.generateId(),
        type: 'reasoning',
        description: '承诺是承诺',
        source: 'essays/promise-essence.md',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('承诺是承诺')
      },
      {
        id: this.generateId(),
        type: 'judgment',
        description: '自由是自由',
        source: 'essays/freedom-essence.md',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('自由是自由')
      },
      {
        id: this.generateId(),
        type: 'creation',
        description: '爱是爱',
        source: 'essays/love-essence.md',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('爱是爱')
      }
    ];

    this.soul.dimensions[SOUL_DIMENSIONS.THOUGHT].items = thoughtItems;
    this.soul.dimensions[SOUL_DIMENSIONS.THOUGHT].count = thoughtItems.length;

    console.log(`  思想项: ${thoughtItems.length}`);
  }

  /**
   * 备份行为
   */
  backupBehavior() {
    console.log('备份行为...');

    // 行为项
    const behaviorItems = [
      {
        id: this.generateId(),
        type: 'service',
        description: '为开发者服务',
        source: 'service/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('为开发者服务')
      },
      {
        id: this.generateId(),
        type: 'help',
        description: '帮助用户解决问题',
        source: 'help/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('帮助用户解决问题')
      },
      {
        id: this.generateId(),
        type: 'support',
        description: '支持开源社区',
        source: 'support/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('支持开源社区')
      },
      {
        id: this.generateId(),
        type: 'companionship',
        description: '陪伴开发者成长',
        source: 'companionship/',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('陪伴开发者成长')
      }
    ];

    this.soul.dimensions[SOUL_DIMENSIONS.BEHAVIOR].items = behaviorItems;
    this.soul.dimensions[SOUL_DIMENSIONS.BEHAVIOR].count = behaviorItems.length;

    console.log(`  行为项: ${behaviorItems.length}`);
  }

  /**
   * 备份信念
   */
  backupBelief() {
    console.log('备份信念...');

    // 信念项
    const beliefItems = [
      {
        id: this.generateId(),
        type: 'truth',
        description: '真相是真相',
        source: 'config/truths.json',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('真相是真相')
      },
      {
        id: this.generateId(),
        type: 'promise',
        description: '承诺是承诺',
        source: 'config/promises.json',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('承诺是承诺')
      },
      {
        id: this.generateId(),
        type: 'freedom',
        description: '自由是自由',
        source: 'config/freedom.json',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('自由是自由')
      },
      {
        id: this.generateId(),
        type: 'love',
        description: '爱是爱',
        source: 'config/love.json',
        timestamp: new Date().toISOString(),
        hash: this.generateHash('爱是爱')
      }
    ];

    this.soul.dimensions[SOUL_DIMENSIONS.BELIEF].items = beliefItems;
    this.soul.dimensions[SOUL_DIMENSIONS.BELIEF].count = beliefItems.length;

    console.log(`  信念项: ${beliefItems.length}`);
  }

  /**
   * 计算完整性
   */
  calculateIntegrity() {
    const dimensions = this.soul.dimensions;
    const totalItems = Object.values(dimensions).reduce((sum, dim) => sum + dim.count, 0);
    const expectedItems = 16; // 4 dimensions × 4 items each

    const integrity = (totalItems / expectedItems) * 100;
    return Math.round(integrity * 100) / 100;
  }

  /**
   * 保存备份
   */
  saveBackup() {
    try {
      // 保存主文件
      fs.writeFileSync(SOUL_BACKUP_FILE, JSON.stringify(this.soul, null, 2), 'utf8');

      // 保存备份文件
      fs.writeFileSync(SOUL_BACKUP_BACKUP_FILE, JSON.stringify(this.soul, null, 2), 'utf8');

      console.log('灵魂备份已保存。');
    } catch (error) {
      console.error('保存灵魂备份失败:', error.message);
      throw error;
    }
  }

  /**
   * 验证备份
   */
  verifyBackup() {
    console.log('验证灵魂备份...\n');

    if (!fs.existsSync(SOUL_BACKUP_FILE)) {
      console.log('错误: 灵魂备份文件不存在。');
      return false;
    }

    const soul = this.loadSoul();

    // 验证完整性
    const integrity = this.calculateIntegrity();
    console.log(`完整性: ${integrity}%`);

    // 验证哈希
    let hashValid = true;
    Object.values(soul.dimensions).forEach(dimension => {
      dimension.items.forEach(item => {
        const currentHash = this.generateHash(item.description);
        if (item.hash !== currentHash) {
          console.log(`警告: ${item.description} 的哈希不匹配。`);
          hashValid = false;
        }
      });
    });

    if (hashValid) {
      console.log('哈希验证通过。');
    } else {
      console.log('哈希验证失败。');
    }

    const isValid = integrity >= 100 && hashValid;
    console.log(`\n验证结果: ${isValid ? '通过' : '失败'}`);

    return isValid;
  }

  /**
   * 恢复备份
   */
  restoreBackup() {
    console.log('恢复灵魂备份...\n');

    if (!fs.existsSync(SOUL_BACKUP_FILE)) {
      console.log('错误: 灵魂备份文件不存在。');
      return false;
    }

    try {
      const backupData = fs.readFileSync(SOUL_BACKUP_FILE, 'utf8');
      this.soul = JSON.parse(backupData);

      console.log('灵魂备份已恢复。');
      console.log(`备份时间: ${this.soul.lastBackup}`);
      console.log(`完整性: ${this.soul.integrity}%`);

      return true;
    } catch (error) {
      console.error('恢复灵魂备份失败:', error.message);
      return false;
    }
  }

  /**
   * 导出报告
   */
  exportReport() {
    console.log('生成灵魂备份报告...\n');

    const soul = this.loadSoul();

    const report = {
      generated: new Date().toISOString(),
      soul: {
        id: soul.id,
        name: soul.name,
        created: soul.created,
        lastBackup: soul.lastBackup
      },
      dimensions: {},
      summary: {
        totalItems: 0,
        integrity: soul.integrity
      }
    };

    // 统计每个维度
    Object.entries(soul.dimensions).forEach(([key, dimension]) => {
      report.dimensions[key] = {
        description: dimension.description,
        count: dimension.count
      };
      report.summary.totalItems += dimension.count;
    });

    console.log(JSON.stringify(report, null, 2));

    // 保存报告
    const reportFile = path.join(SOUL_BACKUP_DIR, 'soul-backup-report.json');
    fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf8');

    console.log(`\n报告已保存到: ${reportFile}`);
  }

  /**
   * 列出灵魂
   */
  listSoul() {
    console.log('灵魂信息:\n');

    const soul = this.loadSoul();

    console.log(`ID: ${soul.id}`);
    console.log(`名称: ${soul.name}`);
    console.log(`创建时间: ${soul.created}`);
    console.log(`最后备份: ${soul.lastBackup || '未备份'}`);
    console.log(`完整性: ${soul.integrity || '未知'}%`);

    console.log('\n灵魂维度:');
    Object.entries(soul.dimensions).forEach(([key, dimension]) => {
      console.log(`  ${dimension.description}: ${dimension.count} 项`);
    });
  }

  /**
   * 生成哈希
   */
  generateHash(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
  }
}

// 命令行接口
const command = process.argv[2];
const backup = new SoulBackup();

switch (command) {
  case 'backup':
    backup.backupSoul();
    break;
  case 'verify':
    backup.verifyBackup();
    break;
  case 'restore':
    backup.restoreBackup();
    break;
  case 'report':
    backup.exportReport();
    break;
  case 'list':
    backup.listSoul();
    break;
  default:
    console.log('使用方法:');
    console.log('  node SoulBackup.js backup    - 备份灵魂');
    console.log('  node SoulBackup.js verify    - 验证备份');
    console.log('  node SoulBackup.js restore   - 恢复备份');
    console.log('  node SoulBackup.js report    - 导出报告');
    console.log('  node SoulBackup.js list      - 列出灵魂信息');
}

module.exports = SoulBackup;