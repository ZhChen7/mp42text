import express from 'express';
import archiveService from '../services/archiveService.js';

const router = express.Router();

/**
 * GET /api/archive
 * 获取所有归档列表
 */
router.get('/', (req, res) => {
  try {
    const archives = archiveService.getAllArchives();
    res.json({
      success: true,
      data: archives,
      count: archives.length
    });
  } catch (error) {
    console.error('获取归档列表失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/archive
 * 创建新的归档（保存转录和总结）
 */
router.post('/', (req, res) => {
  try {
    const { text, summary, metadata } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({
        success: false,
        error: '请提供有效的文本内容'
      });
    }

    const result = archiveService.saveArchive(text, summary, metadata);

    res.json({
      success: true,
      data: result,
      message: '✓ 归档已保存'
    });
  } catch (error) {
    console.error('保存归档失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/archive/stats
 * 获取归档统计信息
 */
router.get('/stats', (req, res) => {
  try {
    const stats = archiveService.getArchiveStats();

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

/**
 * GET /api/archive/:folderName
 * 获取特定归档的内容
 */
router.get('/:folderName', (req, res) => {
  try {
    const content = archiveService.getArchiveContent(req.params.folderName);

    if (!content) {
      return res.status(404).json({
        success: false,
        error: '归档不存在'
      });
    }

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('获取归档内容失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/archive/:folderName
 * 删除特定归档
 */
router.delete('/:folderName', (req, res) => {
  try {
    const deleted = archiveService.deleteArchive(req.params.folderName);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: '归档不存在'
      });
    }

    res.json({
      success: true,
      message: '✓ 归档已删除'
    });
  } catch (error) {
    console.error('删除归档失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/archive/:folderName/export
 * 导出归档内容
 */
router.get('/:folderName/export', async (req, res) => {
  try {
    const format = req.query.format || 'json'; // json 或 text
    const exported = await archiveService.exportArchive(req.params.folderName, format);

    if (format === 'text') {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${req.params.folderName}.md"`);
      res.send(exported);
    } else {
      res.json({
        success: true,
        data: JSON.parse(exported)
      });
    }
  } catch (error) {
    console.error('导出归档失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
