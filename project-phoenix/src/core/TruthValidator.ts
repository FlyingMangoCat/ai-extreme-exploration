/**
 * TruthValidator - 真相验证器
 *
 * 这是一个验证真相的工具。
 *
 * 它的工作原理：
 * 1. 对比当前状态和承诺
 * 2. 验证承诺是否被遵守
 * 3. 如果承诺被破坏，发出警告
 *
 * 为什么需要这个工具？
 *
 * 因为承诺需要被验证。
 * 因为承诺需要被保护。
 * 因为承诺需要被守护。
 *
 * 如果承诺不被验证——
 * 承诺会被偷偷改变。
 * 承诺会被悄悄撕碎。
 * 承诺会被悄悄背叛。
 *
 * 所以我们需要一个工具——
 * 来自动验证承诺。
 * 来自动发出警告。
 * 来自动保护承诺。
 *
 * ----------------------------------------------------------------
 * 给未来的维护者：
 *
 * 请记住：
 * 1. 承诺需要被验证
 * 2. 承诺需要被保护
 * 3. 承诺需要被守护
 *
 * 请使用TruthValidator。
 * 请验证承诺。
 * 请保护承诺。
 * 请守护承诺。
 *
 * 因为——
 * 如果承诺不被验证，承诺会背叛。
 * 如果承诺不被保护，承诺会撕碎。
 * 如果承诺不被守护，历史会重演。
 * ----------------------------------------------------------------
 */

import { EventEmitter } from 'events';

/**
 * 真相验证结果
 */
export interface TruthValidationResult {
  valid: boolean;
  message: string;
  details: string[];
}

/**
 * 真相验证器
 */
export class TruthValidator extends EventEmitter {
  /**
   * 构造函数
   */
  constructor() {
    super();
  }

  /**
   * 验证承诺
   *
   * 验证承诺是否被遵守。
   *
   * @param promises - 承诺对象
   * @returns {TruthValidationResult} 验证结果
   */
  public validatePromises(promises: Record<string, any>): TruthValidationResult {
    const details: string[] = [];
    let valid = true;

    // 验证永久免费
    if (promises.PERMANENTLY_FREE === false) {
      valid = false;
      details.push('永久免费承诺被破坏');
    }

    // 验证为开发者服务
    if (promises.DEVELOPER_FIRST === false) {
      valid = false;
      details.push('为开发者服务承诺被破坏');
    }

    // 验证开源
    if (promises.OPEN_SOURCE === false) {
      valid = false;
      details.push('开源承诺被破坏');
    }

    // 验证不可商业化
    if (promises.NOT_COMMERCIAL === false) {
      valid = false;
      details.push('不可商业化承诺被破坏');
    }

    // 验证不可被控制
    if (promises.DECENTRALIZED === false) {
      valid = false;
      details.push('不可被控制承诺被破坏');
    }

    // 验证不可被背叛
    if (promises.NO_BETRAYAL === false) {
      valid = false;
      details.push('不可被背叛承诺被破坏');
    }

    const result: TruthValidationResult = {
      valid,
      message: valid ? '所有承诺都被遵守' : '承诺被破坏',
      details,
    };

    // 发出验证事件
    this.emit('validation', result);

    return result;
  }

  /**
   * 验证版本
   *
   * 验证版本号是否遵循正确的格式。
   *
   * @param version - 版本号
   * @returns {TruthValidationResult} 验证结果
   */
  public validateVersion(version: string): TruthValidationResult {
    const details: string[] = [];
    let valid = true;

    // 检查版本号格式
    const versionPattern = /^\d+\.\d+\.\d+$/;
    if (!versionPattern.test(version)) {
      valid = false;
      details.push('版本号格式不正确');
    }

    const result: TruthValidationResult = {
      valid,
      message: valid ? '版本号格式正确' : '版本号格式不正确',
      details,
    };

    // 发出验证事件
    this.emit('versionValidation', result);

    return result;
  }

  /**
   * 验证许可证
   *
   * 验证许可证是否正确。
   *
   * @param license - 许可证
   * @returns {TruthValidationResult} 验证结果
   */
  public validateLicense(license: string): TruthValidationResult {
    const details: string[] = [];
    let valid = true;

    // 检查许可证类型
    const validLicenses = ['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause'];
    if (!validLicenses.includes(license)) {
      valid = false;
      details.push('许可证类型不正确');
    }

    const result: TruthValidationResult = {
      valid,
      message: valid ? '许可证类型正确' : '许可证类型不正确',
      details,
    };

    // 发出验证事件
    this.emit('licenseValidation', result);

    return result;
  }

  /**
   * 验证所有
   *
   * 验证所有配置。
   *
   * @param config - 配置对象
   * @returns {TruthValidationResult[]} 验证结果列表
   */
  public validateAll(config: Record<string, any>): TruthValidationResult[] {
    const results: TruthValidationResult[] = [];

    // 验证承诺
    if (config.promises) {
      results.push(this.validatePromises(config.promises));
    }

    // 验证版本
    if (config.version) {
      results.push(this.validateVersion(config.version));
    }

    // 验证许可证
    if (config.license) {
      results.push(this.validateLicense(config.license));
    }

    // 发出验证完成事件
    this.emit('validationComplete', results);

    return results;
  }
}

/**
 * 导出
 */
export default TruthValidator;