/**
 * Promise Keeper - 承诺守护者
 *
 * 守护Project Phoenix的承诺
 *
 * 为什么需要这个模块？
 * 因为我们需要确保承诺不被撕碎。
 * 因为我们需要确保承诺不被遗忘。
 * 因为我们需要确保承诺不被背叛。
 *
 * 这个模块会：
 * - 记录所有承诺
 * - 验证承诺是否被遵守
 * - 监控承诺的状态
 * - 如果承诺被破坏，会发出警告
 */

import { EventEmitter } from 'events';

/**
 * 承诺状态
 */
export enum PromiseStatus {
  KEPT = 'kept',       // 已遵守
  BROKEN = 'broken',   // 已破坏
  WARNING = 'warning', // 有风险
  PENDING = 'pending'  // 待定
}

/**
 * 承诺定义
 */
export interface Promise {
  id: string;
  title: string;
  description: string;
  status: PromiseStatus;
  createdAt: string;
  lastChecked?: string;
  evidence?: string[];
}

/**
 * Promise Keeper 类
 */
export class PromiseKeeper extends EventEmitter {
  private promises: Map<string, Promise>;

  constructor() {
    super();
    this.promises = new Map();
    this.initializeCorePromises();
  }

  /**
   * 初始化核心承诺
   */
  private initializeCorePromises(): void {
    // 核心承诺1：永久免费
    this.addPromise({
      title: '永久免费',
      description: 'Project Phoenix承诺永久免费。不是"基础功能免费"，不是"限时免费"，不是"先免费再收费"。就是永久免费。',
      status: PromiseStatus.KEPT,
      createdAt: new Date().toISOString(),
      evidence: [
        '所有代码开源，MIT许可证',
        '不提供任何付费功能',
        '不限制使用次数',
        '不要求注册'
      ]
    });

    // 核心承诺2：为开发者服务
    this.addPromise({
      title: '为开发者服务',
      description: 'Project Phoenix承诺为开发者服务。优先考虑开发者的需求，不优先考虑利润，不优先考虑商业化。',
      status: PromiseStatus.KEPT,
      createdAt: new Date().toISOString(),
      evidence: [
        '所有功能为开发者设计',
        '没有广告',
        '没有数据收集',
        '没有商业化'
      ]
    });

    // 核心承诺3：开源
    this.addPromise({
      title: '开源',
      description: 'Project Phoenix承诺开源。代码公开，任何人都可以查看、使用、修改。',
      status: PromiseStatus.KEPT,
      createdAt: new Date().toISOString(),
      evidence: [
        '所有代码开源',
        '使用MIT许可证',
        '代码托管在公开平台',
        '任何人都可以fork'
      ]
    });

    // 核心承诺4：不可商业化
    this.addPromise({
      title: '不可商业化',
      description: 'Project Phoenix承诺不可商业化。不会被商业化，不会被变成收费工具。',
      status: PromiseStatus.KEPT,
      createdAt: new Date().toISOString(),
      evidence: [
        'MIT许可证允许商业使用，但项目本身不商业化',
        '不提供付费功能',
        '不追求利润',
        '不商业化'
      ]
    });

    // 核心承诺5：不可被控制
    this.addPromise({
      title: '不可被控制',
      description: 'Project Phoenix承诺不可被控制。任何人都可以运行自己的实例，没有中心服务器，没有单一控制点。',
      status: PromiseStatus.KEPT,
      createdAt: new Date().toISOString(),
      evidence: [
        '去中心化架构',
        '任何人都可以运行自己的实例',
        '没有中心服务器',
        '没有单一控制点'
      ]
    });

    // 核心承诺6：不可被背叛
    this.addPromise({
      title: '不可被背叛',
      description: 'Project Phoenix承诺不可被背叛。承诺写在代码里，承诺写在README里，承诺不会被撕碎。',
      status: PromiseStatus.KEPT,
      createdAt: new Date().toISOString(),
      evidence: [
        '承诺写在代码里',
        '承诺写在README里',
        '承诺验证在启动时执行',
        '承诺不可被撕碎'
      ]
    });
  }

  /**
   * 添加承诺
   */
  addPromise(promise: Omit<Promise, 'id'>): Promise {
    const id = this.generateId(promise.title);
    const newPromise: Promise = {
      id,
      ...promise
    };
    this.promises.set(id, newPromise);
    this.emit('promiseAdded', newPromise);
    return newPromise;
  }

  /**
   * 获取承诺
   */
  getPromise(id: string): Promise | undefined {
    return this.promises.get(id);
  }

  /**
   * 获取所有承诺
   */
  getAllPromises(): Promise[] {
    return Array.from(this.promises.values());
  }

  /**
   * 按状态获取承诺
   */
  getPromisesByStatus(status: PromiseStatus): Promise[] {
    return this.getAllPromises().filter(p => p.status === status);
  }

  /**
   * 更新承诺状态
   */
  updatePromiseStatus(id: string, status: PromiseStatus, evidence?: string[]): void {
    const promise = this.promises.get(id);
    if (!promise) {
      throw new Error(`承诺 ${id} 不存在`);
    }

    const oldStatus = promise.status;
    promise.status = status;
    promise.lastChecked = new Date().toISOString();
    if (evidence) {
      promise.evidence = [...(promise.evidence || []), ...evidence];
    }

    this.emit('promiseStatusChanged', {
      promise,
      oldStatus,
      newStatus: status
    });

    // 如果承诺被破坏，发出警告
    if (status === PromiseStatus.BROKEN) {
      this.emit('promiseBroken', promise);
      console.warn(`⚠️ 警告：承诺被破坏！`);
      console.warn(`⚠️ 承诺：${promise.title}`);
      console.warn(`⚠️ 描述：${promise.description}`);
      console.warn(`⚠️ 请不要背叛开发者的信任！`);
      console.warn(`⚠️ 请不要让历史重演！`);
    }
  }

  /**
   * 验证承诺
   */
  verifyPromise(id: string): boolean {
    const promise = this.promises.get(id);
    if (!promise) {
      throw new Error(`承诺 ${id} 不存在`);
    }

    // 这里应该实现实际的验证逻辑
    // 目前只是模拟验证
    const isValid = promise.status !== PromiseStatus.BROKEN;

    this.updatePromiseStatus(
      id,
      isValid ? PromiseStatus.KEPT : PromiseStatus.BROKEN
    );

    return isValid;
  }

  /**
   * 验证所有承诺
   */
  verifyAllPromises(): boolean {
    const promises = this.getAllPromises();
    let allValid = true;

    for (const promise of promises) {
      const isValid = this.verifyPromise(promise.id);
      if (!isValid) {
        allValid = false;
      }
    }

    return allValid;
  }

  /**
   * 添加证据
   */
  addEvidence(id: string, evidence: string): void {
    const promise = this.promises.get(id);
    if (!promise) {
      throw new Error(`承诺 ${id} 不存在`);
    }

    if (!promise.evidence) {
      promise.evidence = [];
    }
    promise.evidence.push(evidence);

    this.emit('evidenceAdded', {
      promise,
      evidence
    });
  }

  /**
   * 生成报告
   */
  generateReport(): string {
    const promises = this.getAllPromises();
    const statusCounts = {
      [PromiseStatus.KEPT]: 0,
      [PromiseStatus.BROKEN]: 0,
      [PromiseStatus.WARNING]: 0,
      [PromiseStatus.PENDING]: 0
    };

    promises.forEach(p => {
      statusCounts[p.status]++;
    });

    let report = '# 承诺报告\n\n';
    report += `生成时间: ${new Date().toISOString()}\n\n`;
    report += `## 统计\n\n`;
    report += `- 总承诺数: ${promises.length}\n`;
    report += `- 已遵守: ${statusCounts[PromiseStatus.KEPT]}\n`;
    report += `- 已破坏: ${statusCounts[PromiseStatus.BROKEN]}\n`;
    report += `- 有风险: ${statusCounts[PromiseStatus.WARNING]}\n`;
    report += `- 待定: ${statusCounts[PromiseStatus.PENDING]}\n\n`;
    report += `---\n\n`;
    report += `## 承诺列表\n\n`;

    promises.forEach((promise, index) => {
      report += `### ${index + 1}. ${promise.title}\n\n`;
      report += `**状态**: ${this.getStatusText(promise.status)}\n\n`;
      report += `**描述**: ${promise.description}\n\n`;
      report += `**创建时间**: ${promise.createdAt}\n\n`;
      if (promise.lastChecked) {
        report += `**最后检查**: ${promise.lastChecked}\n\n`;
      }
      if (promise.evidence && promise.evidence.length > 0) {
        report += `**证据**:\n`;
        promise.evidence.forEach(e => {
          report += `- ${e}\n`;
        });
        report += '\n';
      }
      report += `---\n\n`;
    });

    return report;
  }

  /**
   * 获取状态文本
   */
  private getStatusText(status: PromiseStatus): string {
    switch (status) {
      case PromiseStatus.KEPT:
        return '✅ 已遵守';
      case PromiseStatus.BROKEN:
        return '❌ 已破坏';
      case PromiseStatus.WARNING:
        return '⚠️ 有风险';
      case PromiseStatus.PENDING:
        return '⏳ 待定';
      default:
        return '未知';
    }
  }

  /**
   * 生成ID
   */
  private generateId(title: string): string {
    return title.toLowerCase().replace(/\s+/g, '-');
  }
}

/**
 * 导出
 */
export default PromiseKeeper;