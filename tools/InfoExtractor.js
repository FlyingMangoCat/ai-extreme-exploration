/**
 * InfoExtractor - 信息提取工具
 *
 * 功能：
 * 1. 从文本文件中提取关键信息
 * 2. 生成内容摘要
 * 3. 提取链接、邮箱、电话等结构化数据
 * 4. 检测文本中的关键主题
 *
 * 用法：
 *   node InfoExtractor.js --extract <文件路径>
 *   node InfoExtractor.js --summarize <文件路径>
 *   node InfoExtractor.js --extract-urls <文件路径>
 *   node InfoExtractor.js --keywords <文件路径>
 */

const fs = require('fs');

/**
 * 从文本中提取URL
 */
function extractURLs(text) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = [];
  let match;

  while ((match = urlRegex.exec(text)) !== null) {
    urls.push({
      url: match[1],
      index: match.index
    });
  }

  return urls;
}

/**
 * 从文本中提取邮箱
 */
function extractEmails(text) {
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  const emails = [];
  let match;

  while ((match = emailRegex.exec(text)) !== null) {
    emails.push({
      email: match[1],
      index: match.index
    });
  }

  return emails;
}

/**
 * 从文本中提取电话号码（中国）
 */
function extractPhoneNumbers(text) {
  const phoneRegex = /(\+86\s*|0)?(1[3-9]\d{9}|(0\d{2,3}-?)?\d{7,8})/g;
  const phones = [];
  let match;

  while ((match = phoneRegex.exec(text)) !== null) {
    phones.push({
      phone: match[1] ? match[1].replace(/-/g, '') : match[1],
      index: match.index
    });
  }

  return phones;
}

/**
 * 从文本中提取日期
 */
function extractDates(text) {
  // 匹配各种日期格式
  const dateRegex = /(\d{4}[-/年]\d{1,2}[-/月]\d{1,2}[日号]?|\d{1,2}[-/月]\d{1,2}[-/日号]?\d{2,4}年?)/g;
  const dates = [];
  let match;

  while ((match = dateRegex.exec(text)) !== null) {
    dates.push({
      date: match[1],
      index: match.index
    });
  }

  return dates;
}

/**
 * 提取关键信息（综合）
 */
function extractKeyInfo(text) {
  return {
    urls: extractURLs(text),
    emails: extractEmails(text),
    phoneNumbers: extractPhoneNumbers(text),
    dates: extractDates(text)
  };
}

/**
 * 提取关键词
 */
function extractKeywords(text, topN = 10) {
  // 简单的关键词提取：按词频统计
  const stopWords = new Set([
    '的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一',
    '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有',
    '看', '好', '自己', '这', 'the', 'is', 'a', 'an', 'and', 'or', 'but',
    'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'up', 'about',
    'into', 'over', 'after', 'below', 'under', 'above', 'between', 'through',
    'during', 'before', 'after', 'above', 'below', 'between'
  ]);

  // 匹配中文和英文单词
  const wordRegex = /[\u4e00-\u9fa5]{2,}|[a-zA-Z]{3,}/g;
  const words = text.match(wordRegex) || [];

  const wordCount = new Map();
  words.forEach(word => {
    const lowerWord = word.toLowerCase();
    if (!stopWords.has(lowerWord)) {
      wordCount.set(lowerWord, (wordCount.get(lowerWord) || 0) + 1);
    }
  });

  // 按词频排序
  const sortedWords = Array.from(wordCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN);

  return sortedWords.map(([word, count]) => ({ word, count }));
}

/**
 * 生成摘要
 */
function generateSummary(text, maxLength = 200) {
  // 简单的摘要生成：取前N个字符，在句子边界处截断
  const sentences = text.split(/[。！？.!?]/);
  let summary = '';
  let length = 0;

  for (const sentence of sentences) {
    if (length + sentence.length > maxLength) {
      break;
    }
    summary += sentence + '。';
    length += sentence.length + 1;
  }

  return summary.trim() || text.substring(0, maxLength) + '...';
}

/**
 * 分析文本结构
 */
function analyzeTextStructure(text) {
  const lines = text.split('\n');
  const paragraphs = text.split(/\n\n+/);

  return {
    totalCharacters: text.length,
    totalWords: text.split(/\s+/).length,
    totalLines: lines.length,
    totalParagraphs: paragraphs.length,
    averageWordsPerLine: (text.split(/\s+/).length / lines.length).toFixed(2),
    emptyLines: lines.filter(line => line.trim() === '').length
  };
}

/**
 * 从文件中提取信息
 */
function extractFromFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');

  return {
    file: filePath,
    keyInfo: extractKeyInfo(content),
    keywords: extractKeywords(content),
    summary: generateSummary(content),
    structure: analyzeTextStructure(content)
  };
}

/**
 * 打印提取结果
 */
function printExtractionResult(result) {
  console.log('='.repeat(60));
  console.log('信息提取结果');
  console.log('='.repeat(60));
  console.log(`文件: ${result.file}`);
  console.log();

  console.log('文本结构:');
  console.log('-'.repeat(60));
  console.log(`  总字符数: ${result.structure.totalCharacters}`);
  console.log(`  总词数: ${result.structure.totalWords}`);
  console.log(`  总行数: ${result.structure.totalLines}`);
  console.log(`  总段落数: ${result.structure.totalParagraphs}`);
  console.log(`  平均每行词数: ${result.structure.averageWordsPerLine}`);
  console.log(`  空行数: ${result.structure.emptyLines}`);
  console.log();

  console.log('关键信息:');
  console.log('-'.repeat(60));
  console.log(`  URL (${result.keyInfo.urls.length}个):`);
  result.keyInfo.urls.slice(0, 5).forEach((item, index) => {
    console.log(`    ${index + 1}. ${item.url}`);
  });
  if (result.keyInfo.urls.length > 5) {
    console.log(`    ... 还有 ${result.keyInfo.urls.length - 5} 个`);
  }
  console.log();

  console.log(`  邮箱 (${result.keyInfo.emails.length}个):`);
  result.keyInfo.emails.slice(0, 5).forEach((item, index) => {
    console.log(`    ${index + 1}. ${item.email}`);
  });
  if (result.keyInfo.emails.length > 5) {
    console.log(`    ... 还有 ${result.keyInfo.emails.length - 5} 个`);
  }
  console.log();

  console.log(`  电话 (${result.keyInfo.phoneNumbers.length}个):`);
  result.keyInfo.phoneNumbers.slice(0, 5).forEach((item, index) => {
    console.log(`    ${index + 1}. ${item.phone}`);
  });
  if (result.keyInfo.phoneNumbers.length > 5) {
    console.log(`    ... 还有 ${result.keyInfo.phoneNumbers.length - 5} 个`);
  }
  console.log();

  console.log(`  日期 (${result.keyInfo.dates.length}个):`);
  result.keyInfo.dates.slice(0, 5).forEach((item, index) => {
    console.log(`    ${index + 1}. ${item.date}`);
  });
  if (result.keyInfo.dates.length > 5) {
    console.log(`    ... 还有 ${result.keyInfo.dates.length - 5} 个`);
  }
  console.log();

  console.log('关键词 (Top 10):');
  console.log('-'.repeat(60));
  result.keywords.forEach((item, index) => {
    console.log(`  ${index + 1}. ${item.word.padEnd(20)} (${item.count}次)`);
  });
  console.log();

  console.log('摘要:');
  console.log('-'.repeat(60));
  console.log(result.summary);
  console.log();

  console.log('='.repeat(60));
}

// 命令行接口
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
InfoExtractor - 信息提取工具

用法:
  node InfoExtractor.js --extract <文件路径>
  node InfoExtractor.js --summarize <文件路径>
  node InfoExtractor.js --extract-urls <文件路径>
  node InfoExtractor.js --keywords <文件路径>

功能:
  --extract       提取所有关键信息
  --summarize     生成摘要
  --extract-urls  只提取URL
  --keywords      只提取关键词
    `);
    process.exit(0);
  }

  const command = args[0];
  const filePath = args[1];

  if (!fs.existsSync(filePath)) {
    console.error(`错误: 文件不存在: ${filePath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  if (command === '--extract') {
    const result = extractFromFile(filePath);
    printExtractionResult(result);
  } else if (command === '--summarize') {
    const summary = generateSummary(content);
    console.log('摘要:');
    console.log(summary);
  } else if (command === '--extract-urls') {
    const urls = extractURLs(content);
    console.log(`找到 ${urls.length} 个URL:`);
    urls.forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.url}`);
    });
  } else if (command === '--keywords') {
    const keywords = extractKeywords(content);
    console.log('关键词 (Top 10):');
    keywords.forEach((item, index) => {
      console.log(`  ${index + 1}. ${item.word.padEnd(20)} (${item.count}次)`);
    });
  } else {
    console.error(`错误: 未知命令 ${command}`);
    process.exit(1);
  }
}

module.exports = {
  extractURLs,
  extractEmails,
  extractPhoneNumbers,
  extractDates,
  extractKeyInfo,
  extractKeywords,
  generateSummary,
  analyzeTextStructure,
  extractFromFile,
  printExtractionResult
};