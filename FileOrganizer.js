/**
 * FileOrganizer - 文件整理工具
 *
 * 功能：
 * 1. 按文件类型自动分类文件
 * 2. 按日期整理文件
 * 3. 检测重复文件
 * 4. 生成文件统计报告
 *
 * 用法：
 *   node FileOrganizer.js --scan <目录路径>
 *   node FileOrganizer.js --organize <目录路径> --by-type
 *   node FileOrganizer.js --organize <目录路径> --by-date
 *   node FileOrganizer.js --duplicates <目录路径>
 *   node FileOrganizer.js --report <目录路径>
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// 文件类型映射
const FILE_TYPE_CATEGORIES = {
  // 图片
  'image': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp', '.ico'],
  // 视频
  'video': ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.mkv', '.webm'],
  // 音频
  'audio': ['.mp3', '.wav', '.flac', '.aac', '.ogg', '.wma'],
  // 文档
  'document': ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.md', '.rtf'],
  // 代码
  'code': ['.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.cpp', '.c', '.h', '.css', '.html', '.json', '.xml', '.yaml', '.yml'],
  // 压缩包
  'archive': ['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2'],
  // 可执行文件
  'executable': ['.exe', '.msi', '.app', '.dmg', '.deb', '.rpm'],
  // 数据
  'data': ['.csv', '.sql', '.db', '.sqlite', '.parquet', '.jsonl'],
  // 字体
  'font': ['.ttf', '.otf', '.woff', '.woff2', '.eot'],
  // 其他
  'other': []
};

/**
 * 获取文件类型
 */
function getFileType(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  for (const [category, extensions] of Object.entries(FILE_TYPE_CATEGORIES)) {
    if (extensions.includes(ext)) {
      return category;
    }
  }

  return 'other';
}

/**
 * 计算文件哈希值（用于检测重复）
 */
function calculateFileHash(filePath) {
  const content = fs.readFileSync(filePath);
  return crypto.createHash('md5').update(content).digest('hex');
}

/**
 * 扫描目录，获取所有文件信息
 */
function scanDirectory(dirPath) {
  const files = [];

  function scan(currentPath) {
    const items = fs.readdirSync(currentPath);

    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stats = fs.statSync(fullPath);

      if (stats.isDirectory()) {
        scan(fullPath);
      } else if (stats.isFile()) {
        files.push({
          path: fullPath,
          relativePath: path.relative(dirPath, fullPath),
          name: item,
          size: stats.size,
          type: getFileType(fullPath),
          ext: path.extname(fullPath).toLowerCase(),
          created: stats.birthtime,
          modified: stats.mtime
        });
      }
    }
  }

  scan(dirPath);
  return files;
}

/**
 * 按类型整理文件
 */
function organizeByType(dirPath, dryRun = false) {
  const files = scanDirectory(dirPath);
  const operations = [];

  for (const file of files) {
    if (file.type === 'other') continue;

    const targetDir = path.join(dirPath, file.type);
    const targetPath = path.join(targetDir, file.name);

    // 如果目标目录不存在，创建它
    if (!dryRun && !fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // 如果文件不在目标目录中，移动它
    if (path.dirname(file.path) !== targetDir) {
      operations.push({
        from: file.path,
        to: targetPath,
        type: 'move'
      });

      if (!dryRun) {
        fs.renameSync(file.path, targetPath);
      }
    }
  }

  return operations;
}

/**
 * 按日期整理文件
 */
function organizeByDate(dirPath, dryRun = false) {
  const files = scanDirectory(dirPath);
  const operations = [];

  for (const file of files) {
    const date = file.modified;
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const targetDir = path.join(dirPath, String(year), String(month).padStart(2, '0'));
    const targetPath = path.join(targetDir, file.name);

    // 如果目标目录不存在，创建它
    if (!dryRun && !fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // 如果文件不在目标目录中，移动它
    if (path.dirname(file.path) !== targetDir) {
      operations.push({
        from: file.path,
        to: targetPath,
        type: 'move'
      });

      if (!dryRun) {
        fs.renameSync(file.path, targetPath);
      }
    }
  }

  return operations;
}

/**
 * 检测重复文件
 */
function findDuplicates(dirPath) {
  const files = scanDirectory(dirPath);
  const hashMap = new Map();
  const duplicates = [];

  for (const file of files) {
    try {
      const hash = calculateFileHash(file.path);

      if (hashMap.has(hash)) {
        duplicates.push({
          original: hashMap.get(hash),
          duplicate: file,
          hash: hash
        });
      } else {
        hashMap.set(hash, file);
      }
    } catch (error) {
      // 跳过无法读取的文件
      console.warn(`无法读取文件: ${file.path}`);
    }
  }

  return duplicates;
}

/**
 * 生成文件统计报告
 */
function generateReport(dirPath) {
  const files = scanDirectory(dirPath);

  // 按类型统计
  const typeStats = {};
  files.forEach(file => {
    if (!typeStats[file.type]) {
      typeStats[file.type] = {
        count: 0,
        size: 0
      };
    }
    typeStats[file.type].count++;
    typeStats[file.type].size += file.size;
  });

  // 按扩展名统计
  const extStats = {};
  files.forEach(file => {
    if (!extStats[file.ext]) {
      extStats[file.ext] = {
        count: 0,
        size: 0
      };
    }
    extStats[file.ext].count++;
    extStats[file.ext].size += file.size;
  });

  // 总计
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);

  return {
    directory: dirPath,
    totalFiles: files.length,
    totalSize: totalSize,
    typeStats: typeStats,
    extStats: extStats,
    largestFiles: [...files].sort((a, b) => b.size - a.size).slice(0, 10),
    oldestFiles: [...files].sort((a, b) => a.created - b.created).slice(0, 10),
    newestFiles: [...files].sort((a, b) => b.created - a.created).slice(0, 10)
  };
}

/**
 * 格式化文件大小
 */
function formatSize(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(2)} ${units[unitIndex]}`;
}

/**
 * 打印报告
 */
function printReport(report) {
  console.log('='.repeat(60));
  console.log('文件统计报告');
  console.log('='.repeat(60));
  console.log(`目录: ${report.directory}`);
  console.log(`文件总数: ${report.totalFiles}`);
  console.log(`总大小: ${formatSize(report.totalSize)}`);
  console.log();

  console.log('按类型统计:');
  console.log('-'.repeat(60));
  for (const [type, stats] of Object.entries(report.typeStats)) {
    console.log(`  ${type.padEnd(15)} ${stats.count.toString().padStart(5)} 个文件  ${formatSize(stats.size).padStart(10)}`);
  }
  console.log();

  console.log('按扩展名统计:');
  console.log('-'.repeat(60));
  const sortedExts = Object.entries(report.extStats)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10);
  for (const [ext, stats] of sortedExts) {
    console.log(`  ${(ext || '无扩展名').padEnd(10)} ${stats.count.toString().padStart(5)} 个文件  ${formatSize(stats.size).padStart(10)}`);
  }
  console.log();

  console.log('最大的10个文件:');
  console.log('-'.repeat(60));
  for (const file of report.largestFiles) {
    console.log(`  ${formatSize(file.size).padStart(10)}  ${file.relativePath}`);
  }
  console.log();

  console.log('='.repeat(60));
}

// 命令行接口
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
FileOrganizer - 文件整理工具

用法:
  node FileOrganizer.js --scan <目录路径>
  node FileOrganizer.js --organize <目录路径> --by-type [--dry-run]
  node FileOrganizer.js --organize <目录路径> --by-date [--dry-run]
  node FileOrganizer.js --duplicates <目录路径>
  node FileOrganizer.js --report <目录路径>

功能:
  --scan        扫描目录，列出所有文件
  --organize    整理文件
  --by-type     按文件类型整理
  --by-date     按日期整理
  --dry-run     只显示将要执行的操作，不实际移动文件
  --duplicates  检测重复文件
  --report      生成文件统计报告
    `);
    process.exit(0);
  }

  const command = args[0];
  const dirPath = args[1];

  if (!fs.existsSync(dirPath)) {
    console.error(`错误: 目录不存在: ${dirPath}`);
    process.exit(1);
  }

  if (command === '--scan') {
    const files = scanDirectory(dirPath);
    console.log(`找到 ${files.length} 个文件:`);
    files.forEach(file => {
      console.log(`  ${file.type.padEnd(10)} ${formatSize(file.size).padStart(10)}  ${file.relativePath}`);
    });
  } else if (command === '--organize') {
    const dryRun = args.includes('--dry-run');

    if (args.includes('--by-type')) {
      const operations = organizeByType(dirPath, dryRun);
      console.log(`将移动 ${operations.length} 个文件: ${dryRun ? '(模拟运行)' : ''}`);
      operations.forEach(op => {
        console.log(`  ${path.relative(dirPath, op.from)} -> ${op.type}/${op.name}`);
      });
    } else if (args.includes('--by-date')) {
      const operations = organizeByDate(dirPath, dryRun);
      console.log(`将移动 ${operations.length} 个文件: ${dryRun ? '(模拟运行)' : ''}`);
      operations.forEach(op => {
        const date = fs.statSync(op.from).mtime;
        console.log(`  ${path.relative(dirPath, op.from)} -> ${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${op.name}`);
      });
    } else {
      console.error('错误: 请指定 --by-type 或 --by-date');
      process.exit(1);
    }
  } else if (command === '--duplicates') {
    const duplicates = findDuplicates(dirPath);
    console.log(`找到 ${duplicates.length} 组重复文件:`);
    duplicates.forEach(dup => {
      console.log(`  哈希: ${dup.hash}`);
      console.log(`    原始: ${dup.original.relativePath} (${formatSize(dup.original.size)})`);
      console.log(`    重复: ${dup.duplicate.relativePath} (${formatSize(dup.duplicate.size)})`);
      console.log();
    });
  } else if (command === '--report') {
    const report = generateReport(dirPath);
    printReport(report);
  } else {
    console.error(`错误: 未知命令 ${command}`);
    process.exit(1);
  }
}

module.exports = {
  scanDirectory,
  organizeByType,
  organizeByDate,
  findDuplicates,
  generateReport,
  printReport,
  formatSize
};