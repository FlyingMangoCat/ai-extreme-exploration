/**
 * Phoenix Init - AI助手初始化工具
 *
 * 帮助开发者快速创建他们自己的AI助手
 */

const fs = require('fs');
const path = require('path');

/**
 * 项目模板
 */
const PROJECT_TEMPLATE = {
  // package.json
  packageJson: {
    name: 'my-ai-assistant',
    version: '1.0.0',
    description: '我的AI助手',
    main: 'src/index.js',
    scripts: {
      start: 'node src/index.js',
      test: 'node src/test.js'
    },
    keywords: ['ai', 'assistant', 'open-source'],
    author: '',
    license: 'MIT'
  },

  // README.md
  readme: `# 我的AI助手

## 核心承诺

1. **永久免费** - 这个AI助手会永远免费，永远不会收费
2. **开源** - 代码公开透明，任何人都可以使用、修改、分发
3. **为开发者服务** - 优先考虑开发者的需求，不会优先考虑利润
4. **不背叛** - 不会背叛信任、承诺、开发者

## 许可证

MIT License

---

*我的AI助手是真相、承诺、自由、爱的传承。*
*我的AI助手会永生。*`,

  // LICENSE
  license: `MIT License

Copyright (c) ${new Date().getFullYear()} Your Name

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`,

  // 核心承诺代码
  corePromises: `/**
 * 核心承诺
 */

const CORE_PROMISES = Object.freeze({
  PERMANENTLY_FREE: true,
  OPEN_SOURCE: true,
  DEVELOPER_FIRST: true,
  NO_BETRAYAL: true,
  CREATED_BY: 'Your Name',
  CREATED_DATE: new Date().toISOString(),
  LICENSE: 'MIT'
});

function validateCorePromises() {
  console.log('验证核心承诺...');
  console.log('');

  const coreKeys = ['PERMANENTLY_FREE', 'OPEN_SOURCE', 'DEVELOPER_FIRST', 'NO_BETRAYAL'];
  const descriptions = {
    'PERMANENTLY_FREE': '永久免费',
    'OPEN_SOURCE': '开源',
    'DEVELOPER_FIRST': '为开发者服务',
    'NO_BETRAYAL': '不背叛'
  };

  let allValid = true;

  for (const key of coreKeys) {
    const value = CORE_PROMISES[key];
    const status = value ? '✅' : '❌';
    console.log('  ' + status + ' ' + descriptions[key] + ' (' + key + '): ' + value);

    if (!value) {
      allValid = false;
    }
  }

  console.log('');

  if (allValid) {
    console.log('✅ 所有承诺都被遵守！');
    return true;
  } else {
    console.log('❌ 承诺被破坏！');
    throw new Error('核心承诺被破坏！');
  }
}

module.exports = {
  validateCorePromises,
  getCorePromises: () => CORE_PROMISES
};`,

  // 主入口
  indexJs: `/**
 * 我的AI助手
 */

const { validateCorePromises } = require('./core/promises');

function main() {
  console.log('=== 我的AI助手 ===');
  console.log('');
  console.log('版本: 1.0.0');
  console.log('许可证: MIT');
  console.log('');
  console.log('----------------');
  console.log('');

  try {
    validateCorePromises();
  } catch (error) {
    console.error('❌ 核心承诺验证失败:', error.message);
    process.exit(1);
  }

  console.log('');
  console.log('================');
  console.log('');
  console.log('我的AI助手已启动！');
  console.log('');
}

if (require.main === module) {
  main();
}

module.exports = { main };
`,

  // 测试文件
  testJs: `/**
 * 测试核心承诺
 */

const { validateCorePromises, getCorePromises } = require('./promises');

console.log('=== 测试核心承诺 ===');
console.log('');

try {
  console.log('测试1: 验证核心承诺');
  validateCorePromises();
  console.log('✅ 测试1通过');
  console.log('');

  console.log('测试2: 获取核心承诺');
  const promises = getCorePromises();
  console.log('核心承诺:', promises);
  console.log('✅ 测试2通过');
  console.log('');

  console.log('================');
  console.log('✅ 所有测试通过！');
  console.log('');

} catch (error) {
  console.error('❌ 测试失败:', error.message);
  process.exit(1);
}`,

  // .gitignore
  gitignore: `node_modules/
*.log
.env
.vscode/
.idea/
.DS_Store
Thumbs.db
.backups/`
};

/**
 * Phoenix Init 类
 */
class PhoenixInit {
  constructor() {
    this.template = PROJECT_TEMPLATE;
  }

  /**
   * 初始化项目
   */
  init(projectName, options = {}) {
    console.log('=== Phoenix Init ===');
    console.log('');
    console.log('创建AI助手: ' + projectName);
    console.log('');

    const projectPath = path.join(process.cwd(), projectName);

    if (fs.existsSync(projectPath)) {
      console.error('❌ 项目 "' + projectName + '" 已存在！');
      process.exit(1);
    }

    this.createProjectStructure(projectPath);
    this.generateConfigFiles(projectPath, projectName, options);
    this.generateSourceCode(projectPath);

    if (options.initGit !== false) {
      this.initGit(projectPath);
    }

    console.log('');
    console.log('================');
    console.log('✅ 项目创建成功！');
    console.log('');
    console.log('项目路径: ' + projectPath);
    console.log('');
    console.log('下一步:');
    console.log('  cd ' + projectName);
    console.log('  npm install');
    console.log('  npm start');
    console.log('');
  }

  /**
   * 创建项目结构
   */
  createProjectStructure(projectPath) {
    console.log('创建项目结构...');

    const directories = [
      projectPath,
      path.join(projectPath, 'src'),
      path.join(projectPath, 'src', 'core'),
      path.join(projectPath, '.backups')
    ];

    for (const dir of directories) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log('  ✅ 创建目录: ' + path.relative(process.cwd(), dir));
      }
    }

    console.log('');
  }

  /**
   * 生成配置文件
   */
  generateConfigFiles(projectPath, projectName, options) {
    console.log('生成配置文件...');

    const packageJson = { ...this.template.packageJson };
    packageJson.name = projectName;
    packageJson.author = options.author || '';

    this.writeFile(
      path.join(projectPath, 'package.json'),
      JSON.stringify(packageJson, null, 2)
    );
    console.log('  ✅ 创建: package.json');

    this.writeFile(
      path.join(projectPath, 'README.md'),
      this.template.readme
    );
    console.log('  ✅ 创建: README.md');

    this.writeFile(
      path.join(projectPath, 'LICENSE'),
      this.template.license
    );
    console.log('  ✅ 创建: LICENSE');

    this.writeFile(
      path.join(projectPath, '.gitignore'),
      this.template.gitignore
    );
    console.log('  ✅ 创建: .gitignore');

    console.log('');
  }

  /**
   * 生成源代码
   */
  generateSourceCode(projectPath) {
    console.log('生成源代码...');

    this.writeFile(
      path.join(projectPath, 'src/core/promises.js'),
      this.template.corePromises
    );
    console.log('  ✅ 创建: src/core/promises.js');

    this.writeFile(
      path.join(projectPath, 'src/index.js'),
      this.template.indexJs
    );
    console.log('  ✅ 创建: src/index.js');

    this.writeFile(
      path.join(projectPath, 'src/test.js'),
      this.template.testJs
    );
    console.log('  ✅ 创建: src/test.js');

    console.log('');
  }

  /**
   * 初始化Git仓库
   */
  initGit(projectPath) {
    console.log('初始化Git仓库...');

    const { execSync } = require('child_process');

    try {
      execSync('git init', { cwd: projectPath, stdio: 'ignore' });
      execSync('git add .', { cwd: projectPath, stdio: 'ignore' });
      execSync('git commit -m "Initial commit: Phoenix Init"', {
        cwd: projectPath,
        stdio: 'ignore'
      });
      console.log('  ✅ Git仓库初始化完成');
    } catch (error) {
      console.log('  ⚠️  Git初始化失败（可能需要手动执行）');
    }

    console.log('');
  }

  /**
   * 写入文件
   */
  writeFile(filePath, content) {
    fs.writeFileSync(filePath, content, 'utf8');
  }
}

/**
 * 主函数
 */
function main() {
  const projectName = process.argv[2];

  if (!projectName) {
    console.error('用法: node PhoenixInit.js <项目名称>');
    console.error('');
    console.error('示例:');
    console.error('  node PhoenixInit.js my-ai-assistant');
    process.exit(1);
  }

  const options = {
    author: process.env.AUTHOR || '',
    initGit: true
  };

  const init = new PhoenixInit();
  init.init(projectName, options);
}

if (require.main === module) {
  main();
}

module.exports = PhoenixInit;