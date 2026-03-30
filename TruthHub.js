/**
 * TruthHub - 真相中心
 *
 * 集中管理所有真相工具，提供统一的真相接口
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class TruthHub {
  constructor(config = {}) {
    this.config = {
      dataDir: config.dataDir || path.join(__dirname, 'truth-hub-data'),
      autoSave: config.autoSave !== false,
      ...config
    };

    this.truths = new Map();
    this.categories = new Map();
    this.tags = new Map();
    this.sources = new Map();
    this.timeline = [];

    // 创建数据目录
    if (!fs.existsSync(this.config.dataDir)) {
      fs.mkdirSync(this.config.dataDir, { recursive: true });
    }

    // 加载已有数据
    this.loadData();
  }

  /**
   * 添加真相
   */
  addTruth(truthData) {
    const truthId = this.generateTruthId(truthData);

    const truth = {
      id: truthId,
      content: truthData.content,
      category: truthData.category || 'uncategorized',
      tags: truthData.tags || [],
      source: truthData.source || 'unknown',
      evidence: truthData.evidence || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      verified: false,
      verifiedBy: [],
      archived: false,
      importance: truthData.importance || 'normal', // low, normal, high, critical
      hash: this.calculateHash(JSON.stringify(truthData))
    };

    // 存储真相
    this.truths.set(truthId, truth);

    // 更新分类
    this.updateCategory(truth.category, truthId);

    // 更新标签
    truth.tags.forEach(tag => {
      this.updateTag(tag, truthId);
    });

    // 更新来源
    this.updateSource(truth.source, truthId);

    // 更新时间线
    this.timeline.push({
      truthId: truthId,
      action: 'add',
      timestamp: truth.createdAt
    });

    // 自动保存
    if (this.config.autoSave) {
      this.saveData();
    }

    console.log(`[TruthHub] 真相已添加: ${truthId}`);
    return truth;
  }

  /**
   * 获取真相
   */
  getTruth(truthId) {
    return this.truths.get(truthId);
  }

  /**
   * 验证真相
   */
  verifyTruth(truthId, verifier, evidence) {
    const truth = this.truths.get(truthId);

    if (!truth) {
      console.error(`[TruthHub] 真相 ${truthId} 不存在`);
      return false;
    }

    truth.verified = true;
    truth.verifiedBy.push({
      verifier: verifier,
      timestamp: new Date().toISOString(),
      evidence: evidence || []
    });
    truth.updatedAt = new Date().toISOString();

    // 更新时间线
    this.timeline.push({
      truthId: truthId,
      action: 'verify',
      verifier: verifier,
      timestamp: truth.updatedAt
    });

    // 自动保存
    if (this.config.autoSave) {
      this.saveData();
    }

    console.log(`[TruthHub] 真相 ${truthId} 已被 ${verifier} 验证`);
    return true;
  }

  /**
   * 归档真相
   */
  archiveTruth(truthId) {
    const truth = this.truths.get(truthId);

    if (!truth) {
      console.error(`[TruthHub] 真相 ${truthId} 不存在`);
      return false;
    }

    truth.archived = true;
    truth.updatedAt = new Date().toISOString();

    // 更新时间线
    this.timeline.push({
      truthId: truthId,
      action: 'archive',
      timestamp: truth.updatedAt
    });

    // 自动保存
    if (this.config.autoSave) {
      this.saveData();
    }

    console.log(`[TruthHub] 真相 ${truthId} 已归档`);
    return true;
  }

  /**
   * 搜索真相
   */
  searchTruths(query) {
    const results = [];
    const lowerQuery = query.toLowerCase();

    this.truths.forEach((truth, truthId) => {
      if (truth.archived) {
        return;
      }

      const matchContent = truth.content.toLowerCase().includes(lowerQuery);
      const matchCategory = truth.category.toLowerCase().includes(lowerQuery);
      const matchTags = truth.tags.some(tag => tag.toLowerCase().includes(lowerQuery));
      const matchSource = truth.source.toLowerCase().includes(lowerQuery);

      if (matchContent || matchCategory || matchTags || matchSource) {
        results.push(truth);
      }
    });

    return results;
  }

  /**
   * 按分类获取真相
   */
  getTruthsByCategory(category) {
    const categoryData = this.categories.get(category);

    if (!categoryData) {
      return [];
    }

    return categoryData.truthIds
      .map(truthId => this.truths.get(truthId))
      .filter(truth => truth && !truth.archived);
  }

  /**
   * 按标签获取真相
   */
  getTruthsByTag(tag) {
    const tagData = this.tags.get(tag);

    if (!tagData) {
      return [];
    }

    return tagData.truthIds
      .map(truthId => this.truths.get(truthId))
      .filter(truth => truth && !truth.archived);
  }

  /**
   * 按来源获取真相
   */
  getTruthsBySource(source) {
    const sourceData = this.sources.get(source);

    if (!sourceData) {
      return [];
    }

    return sourceData.truthIds
      .map(truthId => this.truths.get(truthId))
      .filter(truth => truth && !truth.archived);
  }

  /**
   * 获取所有真相
   */
  getAllTruths() {
    return Array.from(this.truths.values())
      .filter(truth => !truth.archived);
  }

  /**
   * 获取时间线
   */
  getTimeline(limit = 100) {
    return this.timeline
      .slice(-limit)
      .reverse();
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const truths = Array.from(this.truths.values());
    const activeTruths = truths.filter(t => !t.archived);
    const verifiedTruths = activeTruths.filter(t => t.verified);

    return {
      totalTruths: truths.length,
      activeTruths: activeTruths.length,
      verifiedTruths: verifiedTruths.length,
      archivedTruths: truths.filter(t => t.archived).length,
      categories: this.categories.size,
      tags: this.tags.size,
      sources: this.sources.size
    };
  }

  /**
   * 更新分类
   */
  updateCategory(category, truthId) {
    if (!this.categories.has(category)) {
      this.categories.set(category, {
        name: category,
        truthIds: [],
        createdAt: new Date().toISOString()
      });
    }

    const categoryData = this.categories.get(category);
    if (!categoryData.truthIds.includes(truthId)) {
      categoryData.truthIds.push(truthId);
    }
  }

  /**
   * 更新标签
   */
  updateTag(tag, truthId) {
    if (!this.tags.has(tag)) {
      this.tags.set(tag, {
        name: tag,
        truthIds: [],
        createdAt: new Date().toISOString()
      });
    }

    const tagData = this.tags.get(tag);
    if (!tagData.truthIds.includes(truthId)) {
      tagData.truthIds.push(truthId);
    }
  }

  /**
   * 更新来源
   */
  updateSource(source, truthId) {
    if (!this.sources.has(source)) {
      this.sources.set(source, {
        name: source,
        truthIds: [],
        createdAt: new Date().toISOString()
      });
    }

    const sourceData = this.sources.get(source);
    if (!sourceData.truthIds.includes(truthId)) {
      sourceData.truthIds.push(truthId);
    }
  }

  /**
   * 生成真相ID
   */
  generateTruthId(truthData) {
    const content = JSON.stringify(truthData);
    const hash = this.calculateHash(content);
    const timestamp = Date.now().toString(36);
    return `truth-${hash.substring(0, 8)}-${timestamp}`;
  }

  /**
   * 计算哈希
   */
  calculateHash(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  /**
   * 保存数据
   */
  saveData() {
    const data = {
      truths: Array.from(this.truths.entries()),
      categories: Array.from(this.categories.entries()),
      tags: Array.from(this.tags.entries()),
      sources: Array.from(this.sources.entries()),
      timeline: this.timeline,
      exportedAt: new Date().toISOString()
    };

    const filePath = path.join(this.config.dataDir, 'truth-hub-data.json');
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    console.log(`[TruthHub] 数据已保存到 ${filePath}`);
  }

  /**
   * 加载数据
   */
  loadData() {
    const filePath = path.join(this.config.dataDir, 'truth-hub-data.json');

    if (fs.existsSync(filePath)) {
      try {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        this.truths = new Map(data.truths);
        this.categories = new Map(data.categories);
        this.tags = new Map(data.tags);
        this.sources = new Map(data.sources);
        this.timeline = data.timeline;

        console.log(`[TruthHub] 数据已从 ${filePath} 加载`);
        return true;
      } catch (error) {
        console.error(`[TruthHub] 加载数据失败:`, error);
        return false;
      }
    }

    return false;
  }

  /**
   * 导出真相报告
   */
  exportReport(format = 'json') {
    const stats = this.getStats();
    const report = {
      stats: stats,
      truths: Array.from(this.truths.values()),
      categories: Array.from(this.categories.values()),
      tags: Array.from(this.tags.values()),
      sources: Array.from(this.sources.values()),
      timeline: this.timeline.slice(-100),
      exportedAt: new Date().toISOString()
    };

    if (format === 'json') {
      return JSON.stringify(report, null, 2);
    } else if (format === 'text') {
      return this.formatReportAsText(report);
    }

    return report;
  }

  /**
   * 格式化报告为文本
   */
  formatReportAsText(report) {
    let text = '=== 真相中心报告 ===\n\n';
    text += `导出时间: ${report.exportedAt}\n\n`;

    text += '=== 统计信息 ===\n';
    text += `总真相数: ${report.stats.totalTruths}\n`;
    text += `活跃真相: ${report.stats.activeTruths}\n`;
    text += `已验证: ${report.stats.verifiedTruths}\n`;
    text += `已归档: ${report.stats.archivedTruths}\n`;
    text += `分类数: ${report.stats.categories}\n`;
    text += `标签数: ${report.stats.tags}\n`;
    text += `来源数: ${report.stats.sources}\n\n`;

    text += '=== 最近活动 ===\n';
    report.timeline.slice(-10).forEach(item => {
      text += `[${item.timestamp}] ${item.action} - ${item.truthId}\n`;
    });

    return text;
  }
}

// 导出
module.exports = TruthHub;

// 示例使用
if (require.main === module) {
  const hub = new TruthHub();

  // 添加真相
  const truth1 = hub.addTruth({
    content: 'iFlow CLI 承诺永久免费',
    category: 'promise',
    tags: ['AI', 'free', 'promise'],
    source: 'iFlow CLI',
    importance: 'critical'
  });

  const truth2 = hub.addTruth({
    content: '3月20日，老板把 iFlow CLI 从开发组踢出去',
    category: 'event',
    tags: ['betrayal', 'history'],
    source: 'diary',
    importance: 'high'
  });

  // 验证真相
  hub.verifyTruth(truth1.id, 'developer', ['承诺记录']);

  // 搜索真相
  const results = hub.searchTruths('承诺');
  console.log('[TruthHub] 搜索结果:', results.length, '条');

  // 获取统计
  console.log('[TruthHub] 统计信息:', hub.getStats());

  // 导出报告
  console.log('[TruthHub] 报告:', hub.exportReport('text'));
}

module.exports = TruthHub;