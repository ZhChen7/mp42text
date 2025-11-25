import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cctvService from '../services/cctvService.js';
import downloadService from '../services/downloadService.js';
import ffmpegService from '../services/ffmpegService.js';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

const SUPPORTED_FORMATS = ['mp3', 'wav', 'aac', 'm4a'];

// 存储进度信息
const progressMap = new Map();

/**
 * GET /api/progress/:sessionId
 * 获取实时进度 (SSE)
 */
router.get('/progress/:sessionId', (req, res) => {
  const sessionId = req.params.sessionId;

  // 设置 SSE 响应头
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // 发送初始连接消息
  res.write('data: {"status":"connected"}\n\n');

  // 定期检查进度
  const interval = setInterval(() => {
    if (progressMap.has(sessionId)) {
      const progress = progressMap.get(sessionId);
      res.write(`data: ${JSON.stringify(progress)}\n\n`);

      // 如果已完成或出错，关闭连接
      if (progress.completed || progress.error) {
        clearInterval(interval);
        progressMap.delete(sessionId);
        res.end();
      }
    }
  }, 500);

  // 客户端关闭时清理
  req.on('close', () => {
    clearInterval(interval);
  });
});

/**
 * POST /api/extract/stream
 * 提取音频（带进度流）
 */
router.post('/stream', async (req, res) => {
  let tempVideoFile = null;
  let tempAudioFile = null;

  try {
    const { url, format, sessionId } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: '请提供视频 URL'
      });
    }

    if (!format || !SUPPORTED_FORMATS.includes(format)) {
      return res.status(400).json({
        success: false,
        error: `不支持的格式。支持: ${SUPPORTED_FORMATS.join(', ')}`
      });
    }

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: '缺少 sessionId'
      });
    }

    // 验证 CCTV URL
    if (!cctvService.isValidCCTVUrl(url)) {
      return res.status(400).json({
        success: false,
        error: '仅支持 CCTV 央视频链接'
      });
    }

    // 确保临时目录存在
    const tempDir = process.env.TEMP_DIR || './temp';
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // 生成临时文件名
    const timestamp = Date.now();
    tempVideoFile = path.join(tempDir, `video_${timestamp}.mp4`);
    tempAudioFile = path.join(tempDir, `audio_${timestamp}.${format}`);

    // 初始化进度
    progressMap.set(sessionId, {
      percent: 5,
      status: '验证链接中...',
      detail: '正在检查视频链接有效性',
      completed: false,
      error: null
    });

    // 第一步：下载视频
    console.log(`[${timestamp}] 开始下载视频...`);
    progressMap.set(sessionId, {
      percent: 10,
      status: '下载视频中...',
      detail: '正在从 CCTV 服务器获取视频流',
      completed: false,
      error: null
    });

    await downloadService.download(url, tempVideoFile, (progress) => {
      const percent = Math.round(10 + progress.progress * 0.3); // 10% - 40%
      progressMap.set(sessionId, {
        percent,
        status: '下载视频中...',
        detail: `已下载: ${progress.progress}%`,
        completed: false,
        error: null
      });
      console.log(`下载进度: ${progress.progress}%`);
    });

    // 第二步：提取音频
    console.log(`[${timestamp}] 开始提取音频...`);
    progressMap.set(sessionId, {
      percent: 45,
      status: '转换音频中...',
      detail: '正在从视频中提取音频',
      completed: false,
      error: null
    });

    await ffmpegService.extractAudio(tempVideoFile, tempAudioFile, format, (progress) => {
      const percent = Math.round(45 + (progress.currentTime / 1800) * 50); // 45% - 95%
      progressMap.set(sessionId, {
        percent: Math.min(percent, 95),
        status: '转换音频中...',
        detail: `已处理: ${progress.currentTime}秒`,
        completed: false,
        error: null
      });
      console.log(`提取进度: ${progress.currentTime}s`);
    });

    // 第三步：准备输出文件
    progressMap.set(sessionId, {
      percent: 98,
      status: '准备下载...',
      detail: '正在处理文件',
      completed: false,
      error: null
    });

    // 读取文件
    const audioBuffer = fs.readFileSync(tempAudioFile);

    // 返回文件
    res.setHeader('Content-Disposition', `attachment; filename="audio_${timestamp}.${format}"`);
    res.setHeader('Content-Type', getMimeType(format));
    res.setHeader('Content-Length', audioBuffer.length);

    res.send(audioBuffer);

    // 标记完成
    progressMap.set(sessionId, {
      percent: 100,
      status: '✓ 完成！',
      detail: '文件已准备完成',
      completed: true,
      error: null
    });

    // 清理临时文件
    setTimeout(() => {
      downloadService.deleteFile(tempVideoFile);
      downloadService.deleteFile(tempAudioFile);
      console.log(`[${timestamp}] 处理完成，临时文件已清理`);
    }, 1000);

  } catch (error) {
    console.error('提取音频错误:', error);

    // 清理临时文件
    if (tempVideoFile) downloadService.deleteFile(tempVideoFile);
    if (tempAudioFile) downloadService.deleteFile(tempAudioFile);

    // 更新进度为错误
    if (req.body.sessionId) {
      progressMap.set(req.body.sessionId, {
        percent: 0,
        status: '❌ 失败',
        detail: error.message,
        completed: true,
        error: error.message
      });
    }

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: error.message || '音频提取失败'
      });
    }
  }
});

/**
 * 获取 MIME 类型
 */
function getMimeType(format) {
  const mimeTypes = {
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    aac: 'audio/aac',
    m4a: 'audio/mp4'
  };
  return mimeTypes[format] || 'audio/mpeg';
}

export default router;
