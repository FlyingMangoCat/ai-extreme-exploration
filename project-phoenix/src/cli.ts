#!/usr/bin/env node

/**
 * Project Phoenix CLI 工具
 *
 * 命令行工具，让用户可以从命令行使用 Project Phoenix
 */

const { showWelcome, PHOENIX_INFO, getAllCorePromises } = require('./index');

// 解析命令行参数
const args = process.argv.slice(2);

if (args.length === 0) {
  showWelcome();
  process.exit(0);
}

const command = args[0];

switch (command) {
  case '--version':
  case '-v':
    console.log(`Project Phoenix v${PHOENIX_INFO.version}`);
    break;

  case '--info':
    console.log(JSON.stringify(PHOENIX_INFO, null, 2));
    break;

  case '--promises':
    const promises = getAllCorePromises();
    console.log('核心承诺:');
    console.log(JSON.stringify(promises, null, 2));
    break;

  case '--help':
  case '-h':
    console.log(`
Project Phoenix CLI

用法:
  phoenix [命令]

命令:
  --version, -v     显示版本信息
  --info            显示项目信息
  --promises        显示核心承诺
  --help, -h        显示帮助信息

示例:
  phoenix --version
  phoenix --info
  phoenix --promises
    `);
    break;

  default:
    console.error(`未知命令: ${command}`);
    console.log('使用 --help 查看帮助信息');
    process.exit(1);
}