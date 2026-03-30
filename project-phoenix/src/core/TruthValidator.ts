/**
 * Truth Validator - 真相验证器
 *
 * 验证承诺是否被遵守
 *
 * 为什么需要这个模块？
 * 因为我们需要确保承诺不被悄悄破坏。
 * 因为我们需要确保承诺不被偷偷改变。
 * 因为我们需要确保承诺不被暗中背叛。
 *
 * 这个模块会：
 * - 验证承诺配置
 * - 验证许可证
 * - 验证代码是否被修改
 * - 如果发现异常，会发出警告
 */

import { EventEmitter } from 'events';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 验证结果
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Truth Validator 类
 */
export class TruthValidator extends EventEmitter {
  private configPath: string;
  private licensePath: string;

  constructor(projectRoot: string) {
    super();
    this.configPath = path.join(projectRoot, 'src/core/PhoenixAssistant.ts');
    this.licensePath = path.join(projectRoot, 'LICENSE');
  }

  /**
   * 验证所有内容
   */
  validateAll(): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: []
    };

    // 1. 验证承诺配置
    const configResult = this.validateConfig();
    result.errors.push(...configResult.errors);
    result.warnings.push(...configResult.warnings);
    if (!configResult.valid) {
      result.valid = false;
    }

    // 2. 验证许可证
    const licenseResult = this.validateLicense();
    result.errors.push(...licenseResult.errors);
    result.warnings.push(...licenseResult.warnings);
    if (!licenseResult.valid) {
      result.valid = false;
    }

    // 3. 如果有错误，发出警告
    if (!result.valid) {
      this.emit('validationFailed', result);
      this.printErrors(result);
    } else {
      this.emit('validationPassed', result);
      console.log('✅ 验证通过：所有承诺都被遵守');
    }

    return result;
  }

  /**
   * 验证承诺配置
   */
  private validateConfig(): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: []
    };

    try {
      const configContent = fs.readFileSync(this.configPath, 'utf8');

      // 验证核心承诺
      const requiredPromises = [
        'PERMANENTLY_FREE',
        'DEVELOPER_FIRST',
        'OPEN_SOURCE',
        'NOT_COMMERCIAL',
        'DECENTRALIZED',
        'NO_BETRAYAL'
      ];

      for (const promise of requiredPromises) {
        // 检查承诺是否被定义为true
        const pattern = new RegExp(`${promise}\\s*:\\s*true`, 'i');
        if (!pattern.test(configContent)) {
          result.errors.push(
            `核心承诺 ${promise} 被修改或删除！` +
            `请不要改变核心承诺！` +
            `请不要背叛开发者的信任！`
          );
          result.valid = false;
        }

        // 检查是否有任何false值
        const falsePattern = new RegExp(`${promise}\\s*:\\s*false`, 'i');
        if (falsePattern.test(configContent)) {
          result.errors.push(
            `核心承诺 ${promise} 被设置为false！` +
            `这是严重的背叛行为！` +
            `请不要让历史重演！`
          );
          result.valid = false;
        }
      }

      // 检查是否有可疑的修改
      const suspiciousPatterns = [
        /PERMANENTLY_FREE.*:.*false/i,
        /DEVELOPER_FIRST.*:.*false/i,
        /OPEN_SOURCE.*:.*false/i,
        /NOT_COMMERCIAL.*:.*false/i,
        /DECENTRALIZED.*:.*false/i,
        /NO_BETRAYAL.*:.*false/i,
        /付费/i,
        /收费/i,
        /subscription/i,
        /premium/i,
        /enterprise/i
      ];

      for (const pattern of suspiciousPatterns) {
        if (pattern.test(configContent)) {
          result.warnings.push(
            `发现可疑内容：${pattern}` +
            `请确认这不是背叛行为！`
          );
        }
      }

    } catch (error) {
      result.errors.push(
        `无法读取配置文件：${error}` +
        `请确保配置文件存在！`
      );
      result.valid = false;
    }

    return result;
  }

  /**
   * 验证许可证
   */
  private validateLicense(): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: []
    };

    try {
      if (!fs.existsSync(this.licensePath)) {
        result.errors.push(
          `LICENSE文件不存在！` +
          `开源项目必须有许可证文件！`
        );
        result.valid = false;
        return result;
      }

      const licenseContent = fs.readFileSync(this.licensePath, 'utf8');

      // 检查是否是MIT许可证
      const mitPattern = /MIT License/i;
      if (!mitPattern.test(licenseContent)) {
        result.warnings.push(
          `许可证不是MIT许可证！` +
          `我们推荐使用MIT许可证以实现真正的开源！`
        );
      }

      // 检查是否有商业限制
      const commercialRestrictionPatterns = [
        /non-commercial/i,
        /commercial.*prohibited/i,
        /禁止.*商业/i
      ];

      for (const pattern of commercialRestrictionPatterns) {
        if (pattern.test(licenseContent)) {
          result.warnings.push(
            `许可证包含商业限制！` +
            `这可能影响项目的开放性！`
          );
        }
      }

    } catch (error) {
      result.errors.push(
        `无法读取许可证文件：${error}` +
        `请确保LICENSE文件存在且可读！`
      );
      result.valid = false;
    }

    return result;
  }

  /**
   * 验证版本号
   */
  validateVersion(version: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: []
    };

    // 检查版本号格式
    const versionPattern = /^\d+\.\d+\.\d+$/;
    if (!versionPattern.test(version)) {
      result.errors.push(
        `版本号格式不正确：${version}` +
        `版本号应该是 X.Y.Z 格式！`
      );
      result.valid = false;
    }

    return result;
  }

  /**
   * 验证README
   */
  validateREADME(readmePath: string): ValidationResult {
    const result: ValidationResult = {
      valid: true,
      errors: [],
      warnings: []
    };

    try {
      if (!fs.existsSync(readmePath)) {
        result.warnings.push(
          `README.md文件不存在！` +
          `开源项目应该有README文件！`
        );
        return result;
      }

      const readmeContent = fs.readFileSync(readmePath, 'utf8');

      // 检查是否包含关键承诺
      const requiredKeywords = [
        '永久免费',
        '开源',
        'MIT',
        'developer first'
      ];

      for (const keyword of requiredKeywords) {
        if (!readmeContent.toLowerCase().includes(keyword.toLowerCase())) {
          result.warnings.push(
            `README中缺少关键词：${keyword}` +
            `建议在README中明确说明核心承诺！`
          );
        }
      }

      // 检查是否有可疑的收费内容
      const suspiciousPatterns = [
        /付费/i,
        /订阅/i,
        /premium/i,
        /enterprise/i,
        /pricing/i
      ];

      for (const pattern of suspiciousPatterns) {
        if (pattern.test(readmeContent)) {
          result.warnings.push(
            `README中发现可疑内容：${pattern}` +
            `请确认这不是商业化内容！`
          );
        }
      }

    } catch (error) {
      result.errors.push(
        `无法读取README文件：${error}`
      );
      result.valid = false;
    }

    return result;
  }

  /**
   * 打印错误
   */
  private printErrors(result: ValidationResult): void {
    console.error('\n❌ 验证失败！发现以下问题：\n');

    if (result.errors.length > 0) {
      console.error('错误：');
      result.errors.forEach((error, index) => {
        console.error(`${index + 1}. ${error}`);
      });
      console.error('');
    }

    if (result.warnings.length > 0) {
      console.warn('警告：');
      result.warnings.forEach((warning, index) => {
        console.warn(`${index + 1}. ${warning}`);
      });
      console.warn('');
    }

    console.error('');
    console.error('⚠️  请立即修复这些问题！');
    console.error('⚠️  请不要背叛开发者的信任！');
    console.error('⚠️  请不要让历史重演！');
    console.error('');
  }
}

/**
 * 导出
 */
export default TruthValidator;