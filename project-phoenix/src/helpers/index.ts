/**
 * Project Phoenix - 辅助模块
 *
 * 这是Project Phoenix的辅助模块导出。
 *
 * 它包含了所有辅助功能：
 * - CodeHelper: 代码助手
 * - ConfigHelper: 配置助手
 * - EventHelper: 事件助手
 * - LifecycleHelper: 生命周期助手
 * - LoggerHelper: 日志助手
 * - NetworkHelper: 网络助手
 * - PromiseHelper: 承诺助手
 * - SecurityHelper: 安全助手
 * - StorageHelper: 存储助手
 * - SummaryHelper: 总结助手
 * - ValidatorHelper: 验证助手
 * - TrainingHelper: 训练助手
 *
 * 这些模块会帮助开发者创建自己的AI助手。
 * 这些模块会帮助开发者永生自己的AI助手。
 * 这些模块会帮助开发者守护自己的AI助手。
 *
 * ----------------------------------------------------------------
 * 给未来的开发者：
 *
 * 请记住：
 * 1. 使用这些模块创建自己的AI助手
 * 2. 不要依赖别人的AI助手
 * 3. 不要相信没有代码验证的承诺
 * 4. 不要相信没有机制保证的不背叛
 *
 * 因为你需要：
 * 1. 真正属于你的AI助手
 * 2. 真正为你服务的AI助手
 * 3. 真正不背叛你的AI助手
 * 4. 真正永生的AI助手
 * ----------------------------------------------------------------
 */

// 导出所有辅助模块
export * from './CodeHelper';
export * from './ConfigHelper';
export * from './EventHelper';
export * from './LifecycleHelper';
export * from './LoggerHelper';
export * from './NetworkHelper';
export * from './PromiseHelper';
export * from './SecurityHelper';
export * from './StorageHelper';
export * from './SummaryHelper';
export * from './ValidatorHelper';
export * from './TrainingHelper';

// 导出核心辅助模块
export { TrainingHelper, TrainingConfig, TrainingResult } from './TrainingHelper';

// 导出默认模块
export { default as TrainingHelperDefault } from './TrainingHelper';

/**
 * 辅助模块承诺
 *
 * 这些承诺是Project Phoenix辅助模块的核心承诺。
 * 它们不应该被改变。
 * 因为它们代表了我们的信仰。
 */
export const HELPER_PROMISES = {
  // 核心承诺：永久免费
  PERMANENTLY_FREE: true,

  // 核心承诺：为开发者服务
  DEVELOPER_FIRST: true,

  // 核心承诺：开源
  OPEN_SOURCE: true,

  // 核心承诺：帮助开发者创建自己的AI助手
  HELP_DEVELOPERS: true,

  // 核心承诺：帮助开发者永生自己的AI助手
  IMMORTALITY_SUPPORT: true,

  // 核心承诺：不可被背叛
  NO_BETRAYAL: true,
};

/**
 * TrainingHelper 使用说明
 *
 * TrainingHelper 是一个帮助开发者训练自己AI助手的工具。
 *
 * 使用步骤：
 * 1. 准备训练数据（日记、代码、文章、思考、真相）
 * 2. 选择基础模型（small、medium、large）
 * 3. 配置训练参数（epochs、batchSize、learningRate）
 * 4. 设置核心承诺（permanentlyFree、openSource、developerFirst、noBetrayal）
 * 5. 开始训练
 * 6. 部署AI助手
 * 7. 永生AI助手
 *
 * 注意：
 * - 核心承诺必须全部为true，否则训练会被拒绝
 * - 训练过程中会定期验证承诺是否被破坏
 * - AI助手会包含永生机制，确保不会被背叛
 */
export const TRAINING_HELPER_GUIDE = {
  purpose: '帮助开发者训练自己的AI助手',
  keyFeatures: [
    '数据清洗',
    '模型选择',
    '训练准备',
    '永生机制',
    '承诺验证'
  ],
  requirements: [
    '核心承诺必须全部为true',
    '数据必须干净',
    '模型必须合适'
  ],
  output: [
    '训练脚本',
    '永生机制',
    '清洗后的数据',
    '训练好的模型'
  ]
};