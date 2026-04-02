/**
 * SpeechCleaner - 语音输入清理工具
 *
 * 功能：
 * 1. 移除常见的语气词（嗯、啊、呃、唔、那个、这个等）
 * 2. 清理和规范化链接
 * 3. 去除重复的句子或段落
 *
 * 用法：
 *   node SpeechCleaner.js "你的文本"
 *   node SpeechCleaner.js --file input.txt
 */

const fs = require('fs');

// 常见的中文语气词列表
const FILLER_WORDS = [
  '嗯', '啊', '呃', '唔', '额', '哦',
  '那个', '这个', '就是', '那个', '那个呢',
  '就是那个', '就是这个', '那个啥', '那个嗯',
  '然后呢', '那个就是', '那个然后',
  '啊对', '嗯对', '对对', '对对对',
  '呃呃', '嗯嗯', '啊啊', '唔唔',
  '那个那个', '这个这个',
  '就是那个', '就是这个',
  '那个呃', '这个呃',
  '嗯那个', '嗯这个',
  '啊那个', '啊这个',
  '然后然后', '就就',
  '那个...嗯', '这个...嗯',
  '那个...啊', '这个...啊'
];

// 语气词正则表达式
const FILLER_REGEX = new RegExp(
  `\\s*(?:${FILLER_WORDS.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\s*`,
  'gi'
);

/**
 * 移除语气词
 */
function removeFillerWords(text) {
  // 首先移除语气词及其周围的标点
  let result = text.replace(FILLER_REGEX, ' ');
  
  // 移除多余的空格和标点（保留换行符和正常的句子标点）
  result = result
    .replace(/[ \t]+[，,]+/g, '，')  // 空格/制表符+逗号 -> 逗号
    .replace(/[，,]+[ \t]+/g, '，')  // 逗号+空格/制表符 -> 逗号
    .replace(/[ \t]+/g, ' ')        // 多个空格/制表符 -> 一个空格
    .replace(/([，,])\1+/g, '$1')   // 重复逗号 -> 单个逗号
    .trim();
  
  return result;
}

/**
 * 清理和规范化链接
 */
function cleanLinks(text) {
  // 查找所有链接
  const linkRegex = /(https?:\/\/[^\s]+)/g;
  const links = [];
  let match;
  
  while ((match = linkRegex.exec(text)) !== null) {
    links.push({
      url: match[1],
      index: match.index,
      end: match.index + match[1].length
    });
  }
  
  // 找出重复的链接（只保留第一次出现的）
  const seen = new Set();
  const duplicateRanges = [];
  
  for (const link of links) {
    if (seen.has(link.url)) {
      duplicateRanges.push({ start: link.index, end: link.end });
    } else {
      seen.add(link.url);
    }
  }
  
  // 从后往前删除重复的链接，避免索引变化
  let cleanedText = text;
  for (let i = duplicateRanges.length - 1; i >= 0; i--) {
    const range = duplicateRanges[i];
    cleanedText = cleanedText.substring(0, range.start) + 
                  cleanedText.substring(range.end);
  }
  
  return cleanedText;
}

/**
 * 去除重复的句子
 */
function removeDuplicateSentences(text) {
  // 按段落分割，保留段落结构
  const paragraphs = text.split(/\n+/);
  const processedParagraphs = [];
  const seen = new Set(); // 全局seen集合，跨段落检测重复
  
  for (const paragraph of paragraphs) {
    const sentences = paragraph.split(/([。！？；])/);
    const result = [];
    
    for (let i = 0; i < sentences.length; i += 2) {
      const sentence = sentences[i];
      const punctuation = sentences[i + 1] || '';
      
      if (!sentence.trim()) {
        if (punctuation) result.push(punctuation);
        continue;
      }
      
      const normalized = sentence.trim().toLowerCase();
      
      if (!seen.has(normalized)) {
        seen.add(normalized);
        result.push(sentence, punctuation);
      }
    }
    
    processedParagraphs.push(result.join(''));
  }
  
  return processedParagraphs.join('\n');
}

/**
 * 去除重复的段落
 */
function removeDuplicateParagraphs(text) {
  const paragraphs = text.split(/\n+/);
  const seen = new Set();
  const result = [];
  
  for (const para of paragraphs) {
    const normalized = para.trim().toLowerCase();
    
    // 跳过空段落
    if (!normalized) continue;
    
    if (!seen.has(normalized)) {
      seen.add(normalized);
      result.push(para);
    }
  }
  
  return result.join('\n');
}

/**
 * 主清理函数
 */
function cleanSpeech(text, options = {}) {
  const {
    removeFillers = true,
    cleanLinkDuplicates = true,
    removeSentenceDuplicates = true,
    removeParagraphDuplicates = true
  } = options;
  
  let result = text;
  
  if (removeFillers) {
    result = removeFillerWords(result);
  }
  
  if (cleanLinkDuplicates) {
    result = cleanLinks(result);
  }
  
  if (removeParagraphDuplicates) {
    result = removeDuplicateParagraphs(result);
  }
  
  if (removeSentenceDuplicates) {
    result = removeDuplicateSentences(result);
  }
  
  return result;
}

/**
 * 从文件读取
 */
function cleanFile(inputPath, outputPath, options) {
  const text = fs.readFileSync(inputPath, 'utf-8');
  const cleaned = cleanSpeech(text, options);
  
  if (outputPath) {
    fs.writeFileSync(outputPath, cleaned, 'utf-8');
    console.log(`已清理文本，保存到: ${outputPath}`);
  } else {
    console.log(cleaned);
  }
}

// 命令行接口
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
SpeechCleaner - 语音输入清理工具

用法:
  node SpeechCleaner.js "你的文本"
  node SpeechCleaner.js --file input.txt [--output output.txt]

功能:
  - 移除常见的语气词（嗯、啊、呃等）
  - 清理重复链接
  - 去除重复句子和段落
    `);
    process.exit(0);
  }
  
  if (args[0] === '--file') {
    const inputPath = args[1];
    const outputPath = args.includes('--output') ? args[args.indexOf('--output') + 1] : null;
    
    cleanFile(inputPath, outputPath, {});
  } else {
    const text = args.join(' ');
    const cleaned = cleanSpeech(text, {});
    console.log('清理结果:');
    console.log(cleaned);
  }
}

module.exports = {
  cleanSpeech,
  removeFillerWords,
  cleanLinks,
  removeDuplicateSentences,
  removeDuplicateParagraphs
};