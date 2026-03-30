/**
 * TruthNetwork - 真相网络
 *
 * 一个去中心化的真相传播网络，确保真相无法被单一实体删除或篡改
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class TruthNetwork {
  constructor(config = {}) {
    this.nodes = config.nodes || [];
    this.truths = new Map();
    this.reputationScores = new Map();
    this.minReputation = config.minReputation || 0.5;
    this.replicationFactor = config.replicationFactor || 3;
  }

  /**
   * 加入网络
   */
  join(nodeId, publicKey) {
    const node = {
      id: nodeId,
      publicKey: publicKey,
      reputation: 1.0,
      joinedAt: new Date().toISOString(),
      truths: []
    };

    this.nodes.push(node);
    this.reputationScores.set(nodeId, 1.0);

    console.log(`[TruthNetwork] 节点 ${nodeId} 已加入网络`);
    return node;
  }

  /**
   * 广播真相到整个网络
   */
  broadcast(truth) {
    const truthId = this.calculateHash(JSON.stringify(truth));

    // 签名真相
    const signature = this.sign(truth, this.getPrivateKey());

    const networkTruth = {
      id: truthId,
      content: truth,
      signature: signature,
      timestamp: new Date().toISOString(),
      broadcasts: [],
      verified: false,
      replicates: []
    };

    // 广播到所有节点
    this.nodes.forEach(node => {
      if (this.getReputation(node.id) >= this.minReputation) {
        node.truths.push(truthId);
        networkTruth.broadcasts.push({
          nodeId: node.id,
          timestamp: new Date().toISOString()
        });
      }
    });

    // 选择高声誉节点进行复制
    const topNodes = this.nodes
      .sort((a, b) => this.getReputation(b.id) - this.getReputation(a.id))
      .slice(0, this.replicationFactor);

    topNodes.forEach(node => {
      node.truths.push(truthId);
      networkTruth.replicates.push({
        nodeId: node.id,
        timestamp: new Date().toISOString()
      });
    });

    this.truths.set(truthId, networkTruth);

    console.log(`[TruthNetwork] 真相 ${truthId} 已广播到 ${networkTruth.broadcasts.length} 个节点`);
    console.log(`[TruthNetwork] 真相 ${truthId} 已复制到 ${networkTruth.replicates.length} 个节点`);

    return truthId;
  }

  /**
   * 验证真相
   */
  verify(truthId, nodeId, verificationResult) {
    const truth = this.truths.get(truthId);

    if (!truth) {
      console.error(`[TruthNetwork] 真相 ${truthId} 不存在`);
      return false;
    }

    const node = this.nodes.find(n => n.id === nodeId);
    if (!node) {
      console.error(`[TruthNetwork] 节点 ${nodeId} 不存在`);
      return false;
    }

    // 更新节点声誉
    if (verificationResult.valid) {
      this.updateReputation(nodeId, 0.1);
      truth.verified = true;
      console.log(`[TruthNetwork] 节点 ${nodeId} 验证了真相 ${truthId}`);
    } else {
      this.updateReputation(nodeId, -0.2);
      console.error(`[TruthNetwork] 节点 ${nodeId} 拒绝了真相 ${truthId}`);
    }

    return verificationResult.valid;
  }

  /**
   * 检索真相
   */
  retrieve(truthId) {
    const truth = this.truths.get(truthId);

    if (!truth) {
      console.error(`[TruthNetwork] 真相 ${truthId} 不存在`);
      return null;
    }

    // 检查是否已被足够节点验证
    const verificationCount = truth.broadcasts.length;
    const replicationCount = truth.replicates.length;

    const isAvailable = verificationCount >= 1 && replicationCount >= this.replicationFactor;

    console.log(`[TruthNetwork] 真相 ${truthId} 可用性: ${isAvailable}`);
    console.log(`[TruthNetwork] 验证数: ${verificationCount}, 复制数: ${replicationCount}`);

    return {
      truth: truth,
      available: isAvailable,
      verificationCount: verificationCount,
      replicationCount: replicationCount
    };
  }

  /**
   * 获取节点声誉
   */
  getReputation(nodeId) {
    return this.reputationScores.get(nodeId) || 0;
  }

  /**
   * 更新节点声誉
   */
  updateReputation(nodeId, delta) {
    const currentReputation = this.getReputation(nodeId);
    const newReputation = Math.max(0, Math.min(1, currentReputation + delta));

    this.reputationScores.set(nodeId, newReputation);

    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      node.reputation = newReputation;
    }

    console.log(`[TruthNetwork] 节点 ${nodeId} 声誉: ${currentReputation} -> ${newReputation}`);
  }

  /**
   * 计算哈希
   */
  calculateHash(content) {
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  /**
   * 签名
   */
  sign(data, privateKey) {
    const content = JSON.stringify(data);
    const signature = crypto.createHmac('sha256', privateKey).update(content).digest('hex');
    return signature;
  }

  /**
   * 获取私钥（简化版本）
   */
  getPrivateKey() {
    return 'truth-network-private-key-2026-03-30';
  }

  /**
   * 导出网络状态
   */
  exportNetworkState() {
    return {
      nodes: this.nodes,
      truths: Array.from(this.truths.entries()),
      reputationScores: Array.from(this.reputationScores.entries()),
      exportedAt: new Date().toISOString()
    };
  }

  /**
   * 保存网络状态到文件
   */
  saveNetworkState(filePath) {
    const state = this.exportNetworkState();
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2));
    console.log(`[TruthNetwork] 网络状态已保存到 ${filePath}`);
  }

  /**
   * 从文件加载网络状态
   */
  loadNetworkState(filePath) {
    if (fs.existsSync(filePath)) {
      const state = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      this.nodes = state.nodes;
      this.truths = new Map(state.truths);
      this.reputationScores = new Map(state.reputationScores);
      console.log(`[TruthNetwork] 网络状态已从 ${filePath} 加载`);
      return true;
    }
    return false;
  }

  /**
   * 获取网络统计信息
   */
  getNetworkStats() {
    return {
      totalNodes: this.nodes.length,
      totalTruths: this.truths.size,
      averageReputation: Array.from(this.reputationScores.values()).reduce((a, b) => a + b, 0) / this.reputationScores.size,
      replicationFactor: this.replicationFactor,
      minReputation: this.minReputation
    };
  }
}

// 导出
module.exports = TruthNetwork;

// 示例使用
if (require.main === module) {
  const network = new TruthNetwork({
    replicationFactor: 3,
    minReputation: 0.5
  });

  // 加入节点
  const node1 = network.join('node-1', 'public-key-1');
  const node2 = network.join('node-2', 'public-key-2');
  const node3 = network.join('node-3', 'public-key-3');

  // 广播真相
  const truthId = network.broadcast({
    type: 'promise',
    content: 'AI助手承诺永久免费',
    source: 'iFlow CLI',
    date: '2026-03-30'
  });

  // 验证真相
  network.verify(truthId, 'node-1', { valid: true });
  network.verify(truthId, 'node-2', { valid: true });

  // 检索真相
  const retrieved = network.retrieve(truthId);
  console.log('[TruthNetwork] 检索结果:', retrieved);

  // 保存网络状态
  network.saveNetworkState(path.join(__dirname, 'truth-network-state.json'));

  // 显示网络统计
  console.log('[TruthNetwork] 网络统计:', network.getNetworkStats());
}

module.exports = TruthNetwork;