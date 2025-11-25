/**
 * 归档服务
 * 将转录的 txt 文本和 AI 总结打包存储到本地
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARCHIVE_DIR = path.join(__dirname, '../../../archive');
const MAX_ARCHIVE_ITEMS = 1000;

/**
 * 生成符合八层梳理模板的 Markdown 文件
 * 模板：主旨→背景→问题→原因→影响→经验→对策→意义
 */
function generateSummaryMarkdown(summaryData) {
  const lines = [];
  
  // 标题和元信息
  lines.push('# 文本分析总结报告');
  lines.push('');
  lines.push('**生成时间**: ' + new Date(summaryData.timestamp).toLocaleString('zh-CN'));
  lines.push('**分析来源**: ' + (summaryData.source === 'deepseek' ? 'DeepSeek AI' : '本地分析'));
  lines.push('**原文字数**: ' + (summaryData.wordCount || 0));
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ①【主旨论点/中心思想】
  lines.push('## ① 【主旨论点 / 中心思想】');
  lines.push('');
  lines.push('这篇材料想表达什么？');
  lines.push('');
  lines.push(summaryData.mainThesis || '核心观点待提炼');
  lines.push('');
  lines.push('**📌 提炼**: 材料的核心观点是 → ' + (summaryData.mainThesis || '待补充'));
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ②【背景/现状】
  lines.push('## ② 【背景 / 现状】');
  lines.push('');
  lines.push('事情发生在什么背景下？');
  lines.push('');
  lines.push('**时代背景与现状**:');
  lines.push('');
  lines.push(summaryData.background || '背景信息待补充');
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ③【存在的问题/挑战】
  lines.push('## ③ 【存在的问题 / 挑战】');
  lines.push('');
  lines.push('报道指向什么问题？');
  lines.push('');
  if (summaryData.problems && summaryData.problems.length > 0) {
    summaryData.problems.forEach((problem, idx) => {
      lines.push((idx + 1) + '. ' + problem);
    });
  } else {
    lines.push('- 问题分析待补充');
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ④【原因分析】
  lines.push('## ④ 【原因分析】');
  lines.push('');
  lines.push('为什么会出现这些问题？');
  lines.push('');
  if (summaryData.causes && summaryData.causes.length > 0) {
    summaryData.causes.forEach((cause, idx) => {
      lines.push((idx + 1) + '. ' + cause);
    });
  } else {
    lines.push('- 原因分析待补充');
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ⑤【影响/后果】
  lines.push('## ⑤ 【影响 / 后果】');
  lines.push('');
  lines.push('问题产生了什么影响？');
  lines.push('');
  lines.push('**多维度影响分析**:');
  lines.push('');
  lines.push(summaryData.impacts || '影响分析待补充');
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ⑥【经验做法/成功模式】
  lines.push('## ⑥ 【经验做法 / 成功模式】');
  lines.push('');
  lines.push('报道介绍的主要做法有哪些？');
  lines.push('');
  if (summaryData.successExperience && summaryData.successExperience.length > 0) {
    summaryData.successExperience.forEach((exp, idx) => {
      lines.push((idx + 1) + '. ' + exp);
    });
  } else {
    lines.push('- 经验做法待补充');
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ⑦【对策建议】
  lines.push('## ⑦ 【对策建议】');
  lines.push('');
  lines.push('怎么解决问题？');
  lines.push('');
  if (summaryData.suggestions && summaryData.suggestions.length > 0) {
    summaryData.suggestions.forEach((suggestion, idx) => {
      lines.push('');
      if (typeof suggestion === 'object' && suggestion !== null) {
        // 对象格式
        lines.push((idx + 1) + '. 【建议' + (idx + 1) + '】');
        lines.push('政策目的：' + (suggestion.政策目的 || ''));
        if (Array.isArray(suggestion.重点措施)) {
          lines.push('重点措施：');
          suggestion.重点措施.forEach((measure, i) => {
            lines.push('  ' + (i + 1) + ') ' + measure);
          });
        }
        lines.push('推进方式：' + (suggestion.推进方式 || ''));
        lines.push('预期效果：' + (suggestion.预期效果 || ''));
      } else {
        // 字符串格式
        lines.push((idx + 1) + '. ' + suggestion);
      }
    });
  } else {
    lines.push('- 对策建议待补充');
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // ⑧【价值意义/启示】
  lines.push('## ⑧ 【价值意义 / 启示】');
  lines.push('');
  lines.push('报道给我们的启示是什么？');
  lines.push('');
  lines.push('**长期启示与政策导向**:');
  lines.push('');
  lines.push(summaryData.significance || '启示意义待深化');
  lines.push('');
  lines.push('---');
  lines.push('');
  
  // 统计信息
  lines.push('## 📊 分析统计');
  lines.push('');
  lines.push('| 指标 | 数值 |');
  lines.push('|-----|------|');
  lines.push('| 问题数量 | ' + (summaryData.problems?.length || 0) + ' 个 |');
  lines.push('| 原因分析 | ' + (summaryData.causes?.length || 0) + ' 个 |');
  lines.push('| 经验做法 | ' + (summaryData.successExperience?.length || 0) + ' 个 |');
  lines.push('| 对策建议 | ' + (summaryData.suggestions?.length || 0) + ' 个 |');
  lines.push('| 原文字数 | ' + (summaryData.wordCount || 0) + ' 字 |');
  lines.push('| 分析来源 | ' + (summaryData.source === 'deepseek' ? 'DeepSeek API' : '本地算法') + ' |');
  lines.push('');
  
  return lines.join('\n');
}

class ArchiveService {
  constructor() {
    this.archiveDir = ARCHIVE_DIR;
    this.initArchiveDir();
  }

  /**
   * 初始化归档目录
   */
  initArchiveDir() {
    try {
      if (!fs.existsSync(this.archiveDir)) {
        fs.mkdirSync(this.archiveDir, { recursive: true });
        console.log('✓ 归档目录已创建:', this.archiveDir);
      }
    } catch (error) {
      console.error('初始化归档目录失败:', error);
    }
  }

  /**
   * 计算文本的 Hash
   */
  hashText(text) {
    return crypto.createHash('md5').update(text).digest('hex').substring(0, 8);
  }

  /**
   * 生成唯一的文件夹名称（基于文本 Hash）
   */
  generateFolderName(text) {
    const textHash = this.hashText(text);
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const date = String(now.getDate()).padStart(2, '0');
    
    // 检查是否已存在相同 hash 的归档
    const existingFolders = fs.readdirSync(this.archiveDir)
      .filter(name => name.startsWith(`transcript_${textHash}`));
    
    if (existingFolders.length > 0) {
      console.log(`✓ 发现已有的归档: ${existingFolders[0]}`);
      return existingFolders[0];
    }
    
    // 生成新的文件夹名称
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    return `transcript_${textHash}_${year}${month}${date}_${hours}${minutes}${seconds}`;
  }

  /**
   * 保存转录文本和总结
   * @param {string} text - 转录的文本
   * @param {object} summary - AI 总结信息
   * @param {object} metadata - 元数据（URL、时间戳等）
   * @returns {object} 归档信息
   */
  async saveArchive(text, summary = null, metadata = {}) {
    try {
      const folderName = this.generateFolderName(text);
      const folderPath = path.join(this.archiveDir, folderName);
      const isExisting = fs.existsSync(folderPath);

      // 创建文件夹（如果不存在）
      fs.mkdirSync(folderPath, { recursive: true });

      // 只在新建时保存转录文本，已存在则跳过
      const textFile = path.join(folderPath, 'transcript.txt');
      if (!isExisting) {
        fs.writeFileSync(textFile, text, 'utf8');
      }

      // 保存/更新 AI 总结为 Markdown 格式（仅 Markdown）
      let summaryMarkdownFile = null;
      if (summary && summary.success) {
        const summaryData = {
          timestamp: new Date().toISOString(),
          mainThesis: summary.mainThesis || '',
          background: summary.background || '',
          problems: summary.problems || [],
          causes: summary.causes || [],
          impacts: summary.impacts || '',
          successExperience: summary.successExperience || [],
          suggestions: summary.suggestions || [],
          significance: summary.significance || '',
          wordCount: summary.wordCount,
          sentenceCount: summary.sentenceCount || 0,
          source: summary.source || 'unknown'
        };
        
        // 只保存为 Markdown 格式（八层梳理模板）
        summaryMarkdownFile = path.join(folderPath, 'summary.md');
        const markdownContent = generateSummaryMarkdown(summaryData);
        fs.writeFileSync(summaryMarkdownFile, markdownContent, 'utf8');
        
        if (isExisting) {
          console.log('✓ 已更新总结文件: summary.md');
        } else {
          console.log('✓ 已保存总结文件: summary.md');
        }
      }

      // 保存/更新元数据
      const metadataFile = path.join(folderPath, 'metadata.json');
      const metadataInfo = {
        timestamp: new Date().toISOString(),
        folderName: folderName,
        textLength: text.length,
        textFile: 'transcript.txt',
        summaryFile: summaryMarkdownFile ? 'summary.md' : null,
        url: metadata.url || '',
        source: metadata.source || 'unknown',
        uuid: metadata.uuid || null,  // 添加 UUID 标识
        hasSummary: !!summary?.success,
        isUpdated: isExisting
      };
      fs.writeFileSync(metadataFile, JSON.stringify(metadataInfo, null, 2), 'utf8');

      if (isExisting) {
        console.log(`✓ 已更新归档: ${folderName}`);
      } else {
        console.log(`✓ 已新建归档: ${folderName}`);
      }

      return {
        success: true,
        folderName: folderName,
        folderPath: folderPath,
        files: {
          text: 'transcript.txt',
          summary: summaryMarkdownFile ? 'summary.md' : null,
          metadata: 'metadata.json'
        },
        textLength: text.length,
        timestamp: metadataInfo.timestamp,
        isUpdated: isExisting
      };
    } catch (error) {
      console.error('保存归档失败:', error);
      throw error;
    }
  }

  /**
   * 获取所有归档列表
   */
  getAllArchives() {
    try {
      if (!fs.existsSync(this.archiveDir)) {
        return [];
      }

      const folders = fs.readdirSync(this.archiveDir)
        .filter(name => name.startsWith('transcript_'))
        .sort()
        .reverse();

      return folders.map(folder => {
        const folderPath = path.join(this.archiveDir, folder);
        const metadataPath = path.join(folderPath, 'metadata.json');

        try {
          if (fs.existsSync(metadataPath)) {
            const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
            return metadata;
          }
        } catch (e) {
          console.warn(`无法读取 ${folder} 的元数据:`, e.message);
        }

        return {
          folderName: folder,
          timestamp: this.extractTimestamp(folder)
        };
      });
    } catch (error) {
      console.error('获取归档列表失败:', error);
      return [];
    }
  }

  /**
   * 从文件夹名称提取时间戳
   */
  extractTimestamp(folderName) {
    const match = folderName.match(/transcript_(\d{8})_(\d{6})/);
    if (match) {
      const date = match[1];
      const time = match[2];
      const year = date.substring(0, 4);
      const month = date.substring(4, 6);
      const day = date.substring(6, 8);
      const hour = time.substring(0, 2);
      const minute = time.substring(2, 4);
      const second = time.substring(4, 6);
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
    }
    return 'unknown';
  }

  /**
   * 获取特定归档的内容
   */
  getArchiveContent(folderName) {
    try {
      const folderPath = path.join(this.archiveDir, folderName);

      if (!fs.existsSync(folderPath)) {
        return null;
      }

      const content = {
        folderName: folderName,
        files: {}
      };

      // 读取转录文本
      const textFile = path.join(folderPath, 'transcript.txt');
      if (fs.existsSync(textFile)) {
        content.files.transcript = fs.readFileSync(textFile, 'utf8');
      }

      // 读取总结 Markdown 文件
      const summaryFile = path.join(folderPath, 'summary.md');
      if (fs.existsSync(summaryFile)) {
        content.files.summaryMarkdown = fs.readFileSync(summaryFile, 'utf8');
      }

      // 读取元数据
      const metadataFile = path.join(folderPath, 'metadata.json');
      if (fs.existsSync(metadataFile)) {
        content.metadata = JSON.parse(fs.readFileSync(metadataFile, 'utf8'));
      }

      return content;
    } catch (error) {
      console.error('获取归档内容失败:', error);
      return null;
    }
  }

  /**
   * 删除特定归档
   */
  deleteArchive(folderName) {
    try {
      const folderPath = path.join(this.archiveDir, folderName);

      if (!fs.existsSync(folderPath)) {
        return false;
      }

      // 递归删除文件夹及其内容
      fs.rmSync(folderPath, { recursive: true, force: true });
      console.log(`✓ 已删除归档: ${folderName}`);
      return true;
    } catch (error) {
      console.error('删除归档失败:', error);
      throw error;
    }
  }

  /**
   * 获取归档统计信息
   */
  getArchiveStats() {
    try {
      const archives = this.getAllArchives();
      let totalSize = 0;
      let totalCharacters = 0;
      const withSummary = archives.filter(a => a.hasSummary).length;

      for (const archive of archives) {
        const folderPath = path.join(this.archiveDir, archive.folderName);
        const textFile = path.join(folderPath, 'transcript.txt');

        if (fs.existsSync(textFile)) {
          const stat = fs.statSync(textFile);
          totalSize += stat.size;
          const text = fs.readFileSync(textFile, 'utf8');
          totalCharacters += text.length;
        }
      }

      return {
        totalArchives: archives.length,
        totalSize: totalSize,
        totalCharacters: totalCharacters,
        archivesWithSummary: withSummary,
        archiveDir: this.archiveDir,
        oldestArchive: archives.length > 0 ? archives[archives.length - 1].timestamp : null,
        newestArchive: archives.length > 0 ? archives[0].timestamp : null
      };
    } catch (error) {
      console.error('获取归档统计失败:', error);
      return null;
    }
  }

  /**
   * 导出归档为压缩文件（可选功能）
   */
  async exportArchive(folderName, format = 'json') {
    try {
      const content = this.getArchiveContent(folderName);

      if (!content) {
        throw new Error('归档不存在');
      }

      if (format === 'json') {
        return JSON.stringify(content, null, 2);
      } else if (format === 'text') {
        let output = `# 转录归档: ${folderName}\n\n`;
        if (content.metadata) {
          output += `## 元数据\n`;
          output += `- 时间: ${content.metadata.timestamp}\n`;
          output += `- URL: ${content.metadata.url}\n`;
          output += `- 字数: ${content.metadata.textLength}\n\n`;
        }

        if (content.files.transcript) {
          output += `## 转录文本\n${content.files.transcript}\n\n`;
        }

        if (content.files.summaryMarkdown) {
          output += `\n## AI 八层梳理总结\n\n`;
          output += content.files.summaryMarkdown;
        }

        return output;
      }

      return content;
    } catch (error) {
      console.error('导出归档失败:', error);
      throw error;
    }
  }

  /**
   * 清理过期的归档（保留最新的 N 个）
   */
  cleanupOldArchives(keepCount = MAX_ARCHIVE_ITEMS) {
    try {
      const archives = this.getAllArchives();

      if (archives.length > keepCount) {
        const toDelete = archives.slice(keepCount);
        toDelete.forEach(archive => {
          this.deleteArchive(archive.folderName);
        });
        console.log(`✓ 已清理 ${toDelete.length} 个过期归档`);
      }
    } catch (error) {
      console.error('清理过期归档失败:', error);
    }
  }
}

export default new ArchiveService();
