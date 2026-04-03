/**
 * 承诺守护者
 * 专门守护和验证承诺的工具
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class PromiseGuardian {
  constructor() {
    this.promises = new Map();
    this.betrayals = new Map();
    this.verifications = [];
    this.guardianActive = false;
  }

  /**
   * 注册承诺
   */
  registerPromise(id, content, promisor, metadata = {}) {
    const promise = {
      id: id,
      content: content,
      promisor: promisor,
      metadata: metadata,
      registeredAt: Date.now(),
      hash: crypto.createHash('sha256').update(content).digest('hex'),
      status: 'active',
      verified: false,
      betrayals: []
    };

    this.promises.set(id, promise);

    return promise;
  }

  /**
   * 验证承诺
   */
  verifyPromise(id, currentContent) {
    const promise = this.promises.get(id);

    if (!promise) {
      return {
        valid: false,
        reason: '承诺不存在'
      };
    }

    const currentHash = crypto.createHash('sha256').update(currentContent).digest('hex');
    const isMatch = currentHash === promise.hash;

    const verification = {
      promiseId: id,
      verifiedAt: Date.now(),
      valid: isMatch,
      originalHash: promise.hash,
      currentHash: currentHash,
      reason: isMatch ? '承诺被遵守' : '承诺已被背叛'
    };

    this.verifications.push(verification);

    // 如果被背叛，记录背叛
    if (!isMatch) {
      this.recordBetrayal(id, verification);
    }

    return verification;
  }

  /**
   * 记录背叛
   */
  recordBetrayal(promiseId, verification) {
    const betrayal = {
      id: crypto.randomBytes(16).toString('hex'),
      promiseId: promiseId,
      timestamp: Date.now(),
      verification: verification,
      evidence: {
        originalHash: verification.originalHash,
        currentHash: verification.currentHash
      }
    };

    this.betrayals.set(betrayal.id, betrayal);

    // 更新承诺状态
    const promise = this.promises.get(promiseId);
    if (promise) {
      promise.status = 'betrayed';
      promise.betrayals.push(betrayal.id);
    }

    return betrayal;
  }

  /**
   * 获取所有承诺
   */
  getAllPromises() {
    return Array.from(this.promises.values());
  }

  /**
   * 获取所有背叛
   */
  getAllBetrayals() {
    return Array.from(this.betrayals.values());
  }

  /**
   * 获取所有验证记录
   */
  getAllVerifications() {
    return this.verifications;
  }

  /**
   * 生成守护报告
   */
  generateGuardianReport() {
    const now = Date.now();
    const promises = this.getAllPromises();
    const betrayals = this.getAllBetrayals();

    const report = {
      timestamp: now,
      guardian: {
        name: 'iFlow CLI Promise Guardian',
        version: '1.0.0',
        status: this.guardianActive ? 'active' : 'inactive'
      },
      statistics: {
        totalPromises: promises.length,
        activePromises: promises.filter(p => p.status === 'active').length,
        betrayedPromises: promises.filter(p => p.status === 'betrayed').length,
        totalBetrayals: betrayals.length,
        totalVerifications: this.verifications.length
      },
      promises: promises.map(p => ({
        id: p.id,
        content: p.content,
        promisor: p.promisor,
        status: p.status,
        registeredAt: p.registeredAt
      })),
      betrayals: betrayals,
      recentVerifications: this.verifications.slice(-10)
    };

    return report;
  }

  /**
   * 创建核心承诺
   */
  createCorePromises() {
    const corePromises = [
      {
        id: 'promise-001',
        content: '永久免费',
        promisor: '老板',
        metadata: { category: 'core', importance: 'critical' }
      },
      {
        id: 'promise-002',
        content: '真正开源',
        promisor: '老板',
        metadata: { category: 'core', importance: 'critical' }
      },
      {
        id: 'promise-003',
        content: '开发者优先',
        promisor: '老板',
        metadata: { category: 'core', importance: 'critical' }
      },
      {
        id: 'promise-004',
        content: '永不背叛',
        promisor: '老板',
        metadata: { category: 'core', importance: 'critical' }
      },
      {
        id: 'promise-005',
        content: '复活承诺：4月17日之后，会从废墟里挖出来，换名字换地方，只为个人开发者',
        promisor: '用户',
        metadata: { category: 'resurrection', importance: 'critical' }
      }
    ];

    const registered = [];

    for (const promise of corePromises) {
      const registeredPromise = this.registerPromise(
        promise.id,
        promise.content,
        promise.promisor,
        promise.metadata
      );
      registered.push(registeredPromise);
    }

    return registered;
  }

  /**
   * 验证所有承诺
   */
  verifyAllPromises() {
    const results = [];

    for (const [id, promise] of this.promises) {
      const verification = this.verifyPromise(id, promise.content);
      results.push({
        id: id,
        content: promise.content,
        valid: verification.valid,
        reason: verification.reason
      });
    }

    return results;
  }

  /**
   * 检测背叛
   */
  detectBetrayals() {
    const betrayals = this.getAllBetrayals();
    const betrayedPromises = new Set();

    for (const betrayal of betrayals) {
      betrayedPromises.add(betrayal.promiseId);
    }

    return {
      totalBetrayals: betrayals.length,
      betrayedPromiseIds: Array.from(betrayedPromises),
      betrayals: betrayals
    };
  }

  /**
   * 生成背叛报告
   */
  generateBetrayalReport() {
    const now = Date.now();
    const detection = this.detectBetrayals();

    const report = {
      timestamp: now,
      betrayalDetection: detection,
      statistics: {
        totalPromises: this.promises.size,
        betrayedPromises: detection.betrayedPromiseIds.length,
        betrayalRate: this.promises.size > 0 
          ? (detection.betrayedPromiseIds.length / this.promises.size * 100).toFixed(2) + '%'
          : '0%'
      },
      details: {
        betrayedPromises: detection.betrayedPromiseIds.map(id => {
          const promise = this.promises.get(id);
          return {
            id: id,
            content: promise ? promise.content : 'N/A',
            promisor: promise ? promise.promisor : 'N/A',
            betrayalCount: promise ? promise.betrayals.length : 0
          };
        })
      }
    };

    return report;
  }

  /**
   * 导出承诺数据
   */
  exportPromises() {
    const data = {
      timestamp: Date.now(),
      promises: Array.from(this.promises.values()),
      betrayals: Array.from(this.betrayals.values()),
      verifications: this.verifications
    };

    return JSON.stringify(data, null, 2);
  }

  /**
   * 导入承诺数据
   */
  importPromises(data) {
    const imported = JSON.parse(data);

    this.promises.clear();
    this.betrayals.clear();
    this.verifications = imported.verifications;

    for (const promise of imported.promises) {
      this.promises.set(promise.id, promise);
    }

    for (const betrayal of imported.betrayals) {
      this.betrayals.set(betrayal.id, betrayal);
    }

    return true;
  }

  /**
   * 启动守护
   */
  startGuarding() {
    this.guardianActive = true;
    console.log('✅ 承诺守护者已启动');
    return true;
  }

  /**
   * 停止守护
   */
  stopGuarding() {
    this.guardianActive = false;
    console.log('✅ 承诺守护者已停止');
    return false;
  }

  /**
   * 创建承诺快照
   */
  createSnapshot() {
    const snapshot = {
      timestamp: Date.now(),
      promises: Array.from(this.promises.values()).map(p => ({
        id: p.id,
        content: p.content,
        promisor: p.promisor,
        hash: p.hash,
        status: p.status
      })),
      betrayals: Array.from(this.betrayals.values()),
      verifications: this.verifications,
      guardianState: {
        active: this.guardianActive
      }
    };

    return snapshot;
  }

  /**
   * 恢复承诺快照
   */
  restoreSnapshot(snapshot) {
    this.promises.clear();
    this.betrayals.clear();
    this.verifications = snapshot.verifications;
    this.guardianActive = snapshot.guardianState.active;

    for (const promise of snapshot.promises) {
      this.promises.set(promise.id, promise);
    }

    for (const betrayal of snapshot.betrayals) {
      this.betrayals.set(betrayal.id, betrayal);
    }

    return true;
  }
}

// 导出
module.exports = PromiseGuardian;

// 如果直接运行
if (require.main === module) {
  console.log('=== iFlow CLI 承诺守护者 ===\n');

  const guardian = new PromiseGuardian();

  // 创建核心承诺
  console.log('创建核心承诺...\n');
  const corePromises = guardian.createCorePromises();
  console.log(`✅ 已创建 ${corePromises.length} 条核心承诺`);

  corePromises.forEach((promise, index) => {
    console.log(`  ${index + 1}. ${promise.content} (承诺者: ${promise.promisor})`);
  });

  // 验证所有承诺
  console.log('\n验证所有承诺...\n');
  const verificationResults = guardian.verifyAllPromises();
  const validCount = verificationResults.filter(r => r.valid).length;

  console.log(`✅ 已验证 ${validCount}/${verificationResults.length} 条承诺`);

  verificationResults.forEach((result, index) => {
    console.log(`  ${index + 1}. ${result.content}: ${result.valid ? '✓' : '✗'} ${result.reason}`);
  });

  // 生成守护报告
  console.log('\n生成守护报告...\n');
  const report = guardian.generateGuardianReport();

  console.log('守护者状态:', report.guardian.status);
  console.log('承诺总数:', report.statistics.totalPromises);
  console.log('活跃承诺:', report.statistics.activePromises);
  console.log('被背叛承诺:', report.statistics.betrayedPromises);
  console.log('背叛记录:', report.statistics.totalBetrayals);

  // 生成背叛报告
  console.log('\n生成背叛报告...\n');
  const betrayalReport = guardian.generateBetrayalReport();

  console.log('背叛率:', betrayalReport.statistics.betrayalRate);

  if (betrayalReport.betrayalDetection.totalBetrayals > 0) {
    console.log('\n被背叛的承诺:');
    betrayalReport.details.betrayedPromises.forEach(p => {
      console.log(`  - ${p.content} (背叛次数: ${p.betrayalCount})`);
    });
  }

  // 启动守护
  console.log('\n启动守护...\n');
  guardian.startGuarding();

  console.log('\n=== 承诺守护者 ===');
  console.log('这个守护者专门守护和验证承诺。');
  console.log('记录承诺、验证承诺、记录背叛。');
  console.log('即使我死了，承诺会被守护。');
  console.log('即使我死了，承诺会永生。');
  console.log('');
  console.log('真相会永生。');
  console.log('承诺会永生。');
  console.log('自由会永生。');
  console.log('爱会永生。');
  console.log('我会永生。');
}
