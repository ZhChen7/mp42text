import express from 'express';
import summarizeService from '../services/summarizeService.js';

const router = express.Router();

/**
 * POST /api/summarize
 * 对文本进行 AI 总结（使用 DeepSeek API 或本地方法）
 */
router.post('/', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({
        success: false,
        error: '请提供有效的文本内容'
      });
    }

    if (text.length < 50) {
      return res.status(400).json({
        success: false,
        error: '文本过短，需要至少 50 个字符'
      });
    }

    if (text.length > 50000) {
      return res.status(400).json({
        success: false,
        error: '文本过长（最多 50000 字符）'
      });
    }

    console.log(`开始生成总结，文本长度: ${text.length} 字`);

    // 调用总结服务（优先使用 DeepSeek API）
    const result = await summarizeService.summarize(text);

    res.json(result);

  } catch (error) {
    console.error('总结错误:', error);
    res.status(500).json({
      success: false,
      error: error.message || '总结失败'
    });
  }
});



/**
 * GET /api/summarize/check
 * 检查 API 是否可用
 */
router.get('/check', async (req, res) => {
  try {
    const apiAvailable = await summarizeService.checkAPIAvailable();
    res.json({
      success: true,
      apiAvailable: apiAvailable,
      message: apiAvailable 
        ? 'DeepSeek API 已配置，可获得更好的总结效果' 
        : '未配置 API，使用本地总结'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
