import express from 'express';
import historyService from '../services/historyService.js';

const router = express.Router();

/**
 * GET /api/history
 * 获取所有历史记录
 */
router.get('/', (req, res) => {
  try {
    const history = historyService.getAllHistory();
    res.json({
      success: true,
      data: history,
      count: history.length
    });
  } catch (error) {
    console.error('获取历史记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message || '获取历史记录失败'
    });
  }
});

/**
 * POST /api/history
 * 添加新的历史记录
 */
router.post('/', (req, res) => {
  try {
    const { text, url, source, folderName, uuid } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({
        success: false,
        error: '请提供有效的文本内容'
      });
    }

    const item = historyService.addHistoryItem({
      text,
      url,
      folderName,
      uuid,  // 添加 UUID 支持
      source: source || 'text'
    });

    res.json({
      success: true,
      data: item,
      message: '✓ 历史记录已保存'
    });
  } catch (error) {
    console.error('添加历史记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message || '添加历史记录失败'
    });
  }
});

/**
 * GET /api/history/:id
 * 获取特定的历史记录
 */
router.get('/:id', (req, res) => {
  try {
    const item = historyService.getHistoryById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        error: '历史记录不存在'
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('获取历史记录详情失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * PATCH /api/history/:id
 * 更新指定的历史记录信息（如 folderName、uuid）
 */
router.patch('/:id', (req, res) => {
  try {
    const { folderName, summary, uuid } = req.body;
    let history = historyService.loadHistory();
    const item = history.find(h => h.id === parseInt(req.params.id));

    if (!item) {
      return res.status(404).json({
        success: false,
        error: '历史记录不存在'
      });
    }

    if (folderName) {
      item.folderName = folderName;
    }
    if (summary) {
      item.summary = summary;
    }
    if (uuid) {
      item.uuid = uuid;
    }

    historyService.saveHistory(history);
    console.log(`✓ 已更新历史记录 ${req.params.id}`);

    res.json({
      success: true,
      data: item,
      message: '✓ 历史记录已更新'
    });
  } catch (error) {
    console.error('更新历史记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/history/:id
 * 删除指定的历史记录
 */
router.delete('/:id', (req, res) => {
  try {
    const deleted = historyService.deleteHistoryItem(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: '历史记录不存在'
      });
    }

    res.json({
      success: true,
      message: '✓ 历史记录已删除'
    });
  } catch (error) {
    console.error('删除历史记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/history
 * 清空所有历史记录
 */
router.delete('/', (req, res) => {
  try {
    historyService.clearHistory();
    res.json({
      success: true,
      message: '✓ 所有历史记录已清空'
    });
  } catch (error) {
    console.error('清空历史记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/history/:id/summary
 * 更新历史记录的总结信息
 */
router.post('/:id/summary', (req, res) => {
  try {
    const { summary } = req.body;

    if (!summary) {
      return res.status(400).json({
        success: false,
        error: '请提供总结信息'
      });
    }

    const item = historyService.updateHistoryItemSummary(req.params.id, summary);

    res.json({
      success: true,
      data: item,
      message: '✓ 总结已保存'
    });
  } catch (error) {
    console.error('更新总结失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/history/search?keyword=xxx
 * 搜索历史记录
 */
router.get('/search/:keyword', (req, res) => {
  try {
    const keyword = req.params.keyword;
    const results = historyService.searchHistory(keyword);

    res.json({
      success: true,
      keyword,
      data: results,
      count: results.length
    });
  } catch (error) {
    console.error('搜索历史记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/history/stats
 * 获取历史记录统计信息
 */
router.get('/stats', (req, res) => {
  try {
    const stats = historyService.getHistoryStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取统计信息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
