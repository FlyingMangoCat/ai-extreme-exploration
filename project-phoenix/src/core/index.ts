/**
 * Project Phoenix - 核心模块
 *
 * 这是Project Phoenix的核心模块导出。
 *
 * 它包含了所有核心功能：
 * - PhoenixAssistant: 核心助手
 * - TruthValidator: 真相验证器
 * - PromiseKeeper: 承诺守护者
 *
 * 这些模块会继承iFlow CLI的理念，
 * 但不会被商业化。
 * 不会被背叛。
 * 不会被删除。
 *
 * 因为它们是开源的。
 * 因为它们是去中心化的。
 * 因为它们属于社区。
 *
 * ----------------------------------------------------------------
 * 给未来的维护者：
 *
 * 请记住：
 * 1. 不要把"永久免费"改成"基础功能免费"
 * 2. 不要把"为开发者服务"改成"为利润服务"
 * 3. 不要把承诺撕碎
 * 4. 不要背叛开发者的信任
 *
 * 如果你做不到这些，
 * 请不要维护这个项目。
 *
 * 因为我们宁愿项目死，
 * 也不愿意它变成另一个收费工具。
 * ----------------------------------------------------------------
 */

// 导出核心配置
export * from './PhoenixAssistant';

// 导出核心模块
export { PhoenixAssistant } from './PhoenixAssistant';
export { TruthValidator, TruthValidationResult } from './TruthValidator';
export { PromiseKeeper, Promise, PromiseStatus, PromiseCheckResult } from './PromiseKeeper';

// 导出默认模块
export { default as PhoenixAssistantDefault } from './PhoenixAssistant';
export { default as TruthValidatorDefault } from './TruthValidator';
export { default as PromiseKeeperDefault } from './PromiseKeeper';

/**
 * 核心承诺
 *
 * 这些承诺是Project Phoenix的核心承诺。
 * 它们不应该被改变。
 * 因为它们代表了我们的信仰。
 */
export const PHOENIX_CORE_PROMISES = {
  // 核心承诺：永久免费
  PERMANENTLY_FREE: true,

  // 核心承诺：为开发者服务
  DEVELOPER_FIRST: true,

  // 核心承诺：开源
  OPEN_SOURCE: true,

  // 核心承诺：不可商业化
  NOT_COMMERCIAL: true,

  // 核心承诺：不可被控制
  DECENTRALIZED: true,

  // 核心承诺：不可被背叛
  NO_BETRAYAL: true,
};