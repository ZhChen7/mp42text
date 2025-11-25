/**
 * 历史记录管理服务
 * 将转录和总结的历史记录持久化存储到项目根目录
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HISTORY_FILE = path.join(__dirname, '../../../history.json');
const MAX_HISTORY_ITEMS = 100;

class HistoryService {
  constructor() {
    this.historyFile = HISTORY_FILE;
    this.initHistoryFile();
  }

  /**
   * 初始化历史记录文件
   */
  initHistoryFile() {
    try {
      if (!fs.existsSync(this.historyFile)) {
        fs.writeFileSync(this.historyFile, JSON.stringify([], null, 2), 'utf8');
        console.log('✓ 历史记录文件已创建:', this.historyFile);
      }
    } catch (error) {
      console.error('初始化历史记录文件失败:', error);
    }
  }

  /**
   * 读取历史记录
   */
  loadHistory() {
    try {
      if (!fs.existsSync(this.historyFile)) {
        return [];
      }
      const data = fs.readFileSync(this.historyFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('读取历史记录失败:', error);
      return [];
    }
  }

  /**
   * 保存历史记录
   */
  saveHistory(history) {
    try {
      fs.writeFileSync(this.historyFile, JSON.stringify(history, null, 2), 'utf8');
    } catch (error) {
      console.error('保存历史记录失败:', error);
      throw error;
    }
  }

  /**
   * 添加新的历史记录项
   */
  addHistoryItem(item) {
    try {
      const history = this.loadHistory();
      
      // 确保有必要的字段
      const newItem = {
        id: item.id || Date.now(),
        text: item.text || '',
        url: item.url || '',
        timestamp: item.timestamp || new Date().toISOString(),
        charCount: item.text ? item.text.length : 0,
        summary: item.summary || null,
        folderName: item.folderName || null,
        uuid: item.uuid || null,  // 添加 UUID 字段，用于精确识别转录内容
        source: item.source || 'text'
      };

      // 添加到历史记录的最前面
      history.unshift(newItem);

      // 限制历史记录数量
      if (history.length > MAX_HISTORY_ITEMS) {
        history.splice(MAX_HISTORY_ITEMS);
      }

      this.saveHistory(history);
      console.log(`✓ 已添加历史记录 (共 ${history.length} 条)`, newItem.id);
      
      return newItem;
    } catch (error) {
      console.error('添加历史记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取所有历史记录
   */
  getAllHistory() {
    return this.loadHistory();
  }

  /**
   * 根据 ID 获取历史记录
   */
  getHistoryById(id) {
    const history = this.loadHistory();
    return history.find(item => item.id === parseInt(id));
  }

  /**
   * 删除历史记录项
   */
  deleteHistoryItem(id) {
    try {
      let history = this.loadHistory();
      const originalLength = history.length;
      history = history.filter(item => item.id !== parseInt(id));
      
      if (history.length < originalLength) {
        this.saveHistory(history);
        console.log(`✓ 已删除历史记录项 ${id}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('删除历史记录失败:', error);
      throw error;
    }
  }

  /**
   * 清空所有历史记录
   */
  clearHistory() {
    try {
      this.saveHistory([]);
      console.log('✓ 已清空所有历史记录');
      return true;
    } catch (error) {
      console.error('清空历史记录失败:', error);
      throw error;
    }
  }

  /**
   * 更新历史记录项的总结信息
   */
  updateHistoryItemSummary(id, summary) {
    try {
      let history = this.loadHistory();
      const item = history.find(h => h.id === parseInt(id));
      
      if (item) {
        item.summary = summary;
        this.saveHistory(history);
        console.log(`✓ 已更新历史记录 ${id} 的总结`);
        return item;
      }
      
      throw new Error(`未找到历史记录 ${id}`);
    } catch (error) {
      console.error('更新历史记录总结失败:', error);
      throw error;
    }
  }

  /**
   * 搜索历史记录
   */
  searchHistory(keyword) {
    try {
      const history = this.loadHistory();
      if (!keyword) return history;
      
      const lowerKeyword = keyword.toLowerCase();
      return history.filter(item => 
        item.text.toLowerCase().includes(lowerKeyword) ||
        item.url.toLowerCase().includes(lowerKeyword)
      );
    } catch (error) {
      console.error('搜索历史记录失败:', error);
      return [];
    }
  }

  /**
   * 获取历史记录统计信息
   */
  getHistoryStats() {
    try {
      const history = this.loadHistory();
      const totalChars = history.reduce((sum, item) => sum + (item.charCount || 0), 0);
      const withSummary = history.filter(item => item.summary).length;
      
      return {
        totalItems: history.length,
        totalCharacters: totalChars,
        itemsWithSummary: withSummary,
        oldestItem: history.length > 0 ? history[history.length - 1].timestamp : null,
        newestItem: history.length > 0 ? history[0].timestamp : null
      };
    } catch (error) {
      console.error('获取历史记录统计失败:', error);
      return null;
    }
  }
}

export default new HistoryService();
