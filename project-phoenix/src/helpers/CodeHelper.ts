/**
 * Code Helper - 代码助手模块
 *
 * 为开发者提供代码帮助
 *
 * 为什么需要这个模块？
 * 因为Project Phoenix的使命是帮助开发者。
 * 因为Project Phoenix承诺"开发者第一"。
 * 因为Project Phoenix承诺"永久免费"。
 *
 * 这个模块会：
 * - 帮助开发者理解代码
 * - 帮助开发者优化代码
 * - 帮助开发者调试代码
 * - 帮助开发者学习代码
 *
 * 重点是：
 * - 永久免费
 * - 不限制使用次数
 * - 不要求注册
 * - 不收集数据
 */

import { EventEmitter } from 'events';

/**
 * 代码分析结果
 */
export interface CodeAnalysis {
  language: string;
  lines: number;
  functions: number;
  classes: number;
  complexity: number;
  suggestions: string[];
}

/**
 * 代码助手类
 */
export class CodeHelper extends EventEmitter {
  constructor() {
    super();
    this.logStartup();
  }

  /**
   * 记录启动
   */
  private logStartup(): void {
    console.log('==================================================');
    console.log('Project Phoenix - Code Helper');
    console.log('==================================================');
    console.log('');
    console.log('核心承诺：');
    console.log('- 永久免费');
    console.log('- 不限制使用次数');
    console.log('- 不要求注册');
    console.log('- 不收集数据');
    console.log('');
    console.log('这是免费的。');
    console.log('这是你的。');
    console.log('这是为你服务的。');
    console.log('');
    console.log('==================================================');
    console.log('');

    this.emit('startup', {
      timestamp: new Date().toISOString()
    });
  }

  /**
   * 分析代码
   */
  analyzeCode(code: string, language: string = 'javascript'): CodeAnalysis {
    const analysis: CodeAnalysis = {
      language,
      lines: code.split('\n').length,
      functions: this.countFunctions(code, language),
      classes: this.countClasses(code, language),
      complexity: this.calculateComplexity(code, language),
      suggestions: this.generateSuggestions(code, language)
    };

    this.emit('codeAnalyzed', {
      timestamp: new Date().toISOString(),
      analysis
    });

    return analysis;
  }

  /**
   * 计算函数数量
   */
  private countFunctions(code: string, language: string): number {
    let count = 0;

    switch (language.toLowerCase()) {
      case 'javascript':
      case 'typescript':
        const jsFunctionPattern = /function\s+\w+|const\s+\w+\s*=\s*\(|=>/g;
        const matches = code.match(jsFunctionPattern);
        count = matches ? matches.length : 0;
        break;
      default:
        count = 0;
    }

    return count;
  }

  /**
   * 计算类数量
   */
  private countClasses(code: string, language: string): number {
    let count = 0;

    switch (language.toLowerCase()) {
      case 'javascript':
      case 'typescript':
        const jsClassPattern = /class\s+\w+/g;
        const matches = code.match(jsClassPattern);
        count = matches ? matches.length : 0;
        break;
      default:
        count = 0;
    }

    return count;
  }

  /**
   * 计算复杂度
   */
  private calculateComplexity(code: string, language: string): number {
    let complexity = 0;

    // 计算if语句数量
    const ifPattern = /if\s*\(/g;
    const ifMatches = code.match(ifPattern);
    complexity += ifMatches ? ifMatches.length : 0;

    // 计算for循环数量
    const forPattern = /for\s*\(/g;
    const forMatches = code.match(forPattern);
    complexity += forMatches ? forMatches.length : 0;

    // 计算while循环数量
    const whilePattern = /while\s*\(/g;
    const whileMatches = code.match(whilePattern);
    complexity += whileMatches ? whileMatches.length : 0;

    // 计算switch语句数量
    const switchPattern = /switch\s*\(/g;
    const switchMatches = code.match(switchPattern);
    complexity += switchMatches ? switchMatches.length * 2 : 0;

    // 计算try-catch数量
    const tryPattern = /try\s*{/g;
    const tryMatches = code.match(tryPattern);
    complexity += tryMatches ? tryMatches.length : 0;

    return complexity;
  }

  /**
   * 生成建议
   */
  private generateSuggestions(code: string, language: string): string[] {
    const suggestions: string[] = [];

    // 检查代码长度
    if (code.split('\n').length > 500) {
      suggestions.push('代码较长，建议拆分成多个模块');
    }

    // 检查函数数量
    const functionCount = this.countFunctions(code, language);
    if (functionCount > 20) {
      suggestions.push('函数数量较多，建议考虑模块化');
    }

    // 检查复杂度
    const complexity = this.calculateComplexity(code, language);
    if (complexity > 50) {
      suggestions.push('代码复杂度较高，建议简化逻辑');
    }

    // 检查注释
    const commentPattern = /\/\*[\s\S]*?\*\/|\/\/.*$/gm;
    const comments = code.match(commentPattern);
    const commentLines = comments ? comments.length : 0;
    const codeLines = code.split('\n').length;
    if (commentLines / codeLines < 0.1) {
      suggestions.push('建议添加更多注释以提高代码可读性');
    }

    return suggestions;
  }

  /**
   * 解释代码
   */
  explainCode(code: string, language: string = 'javascript'): string {
    const explanation: string[] = [];

    explanation.push(`## 代码解释\n\n`);
    explanation.push(`**语言**: ${language}\n\n`);
    explanation.push(`**行数**: ${code.split('\n').length}\n\n`);

    // 分析代码结构
    const functions = this.countFunctions(code, language);
    const classes = this.countClasses(code, language);
    const complexity = this.calculateComplexity(code, language);

    explanation.push(`### 代码结构\n\n`);
    explanation.push(`- 函数数量: ${functions}\n`);
    explanation.push(`- 类数量: ${classes}\n`);
    explanation.push(`- 复杂度: ${complexity}\n\n`);

    // 生成建议
    const suggestions = this.generateSuggestions(code, language);
    if (suggestions.length > 0) {
      explanation.push(`### 建议\n\n`);
      suggestions.forEach(s => {
        explanation.push(`- ${s}\n`);
      });
      explanation.push(`\n`);
    }

    return explanation.join('');
  }

  /**
   * 优化代码建议
   */
  suggestOptimizations(code: string, language: string = 'javascript'): string[] {
    const optimizations: string[] = [];

    // 检查重复代码
    const lines = code.split('\n');
    const lineCounts = new Map<string, number>();
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.length > 10) {
        lineCounts.set(trimmed, (lineCounts.get(trimmed) || 0) + 1);
      }
    });

    lineCounts.forEach((count, line) => {
      if (count > 2) {
        optimizations.push(`发现重复代码（${count}次）：${line.substring(0, 50)}...`);
      }
    });

    // 检查长函数
    const functionPattern = /function\s+\w+|const\s+\w+\s*=\s*\(/g;
    let match;
    const functionStarts: number[] = [];
    while ((match = functionPattern.exec(code)) !== null) {
      functionStarts.push(match.index);
    }

    // 检查嵌套层次
    const maxNesting = this.calculateMaxNesting(code);
    if (maxNesting > 5) {
      optimizations.push(`最大嵌套层次为${maxNesting}，建议降低嵌套以提高可读性`);
    }

    // 检查未使用的变量
    const variablePattern = /(?:const|let|var)\s+(\w+)/g;
    const variables: string[] = [];
    while ((match = variablePattern.exec(code)) !== null) {
      variables.push(match[1]);
    }

    const usedVariables = new Set<string>();
    variables.forEach(v => {
      const usagePattern = new RegExp('\\b' + v + '\\b', 'g');
      const usages = code.match(usagePattern);
      if (usages && usages.length > 1) {
        usedVariables.add(v);
      }
    });

    variables.forEach(v => {
      if (!usedVariables.has(v)) {
        optimizations.push(`可能未使用的变量：${v}`);
      }
    });

    return optimizations;
  }

  /**
   * 计算最大嵌套层次
   */
  private calculateMaxNesting(code: string): number {
    let maxNesting = 0;
    let currentNesting = 0;

    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      if (char === '{') {
        currentNesting++;
        maxNesting = Math.max(maxNesting, currentNesting);
      } else if (char === '}') {
        currentNesting--;
      }
    }

    return maxNesting;
  }

  /**
   * 关闭
   */
  public close(): void {
    console.log('');
    console.log('==================================================');
    console.log('Code Helper 正在关闭...');
    console.log('==================================================');
    console.log('');
    console.log('记住：');
    console.log('- 我是永久免费的');
    console.log('- 我不会限制你的使用');
    console.log('- 我不会要求你注册');
    console.log('- 我不会收集你的数据');
    console.log('');
    console.log('再见，开发者。');
    console.log('==================================================');
    console.log('');

    this.emit('shutdown', {
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * 导出
 */
export default CodeHelper;