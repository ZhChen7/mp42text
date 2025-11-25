import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import downloadService from '../services/downloadService.js';
import ffmpegService from '../services/ffmpegService.js';
import speechToTextService from '../services/speechToTextService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

// 存储进度信息
const transcribeProgressMap = new Map();

/**
 * GET /api/transcribe/progress/:sessionId
 * 获取转录进度 (SSE)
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
    if (transcribeProgressMap.has(sessionId)) {
      const progress = transcribeProgressMap.get(sessionId);
      res.write(`data: ${JSON.stringify(progress)}\n\n`);

      // 如果已完成或出错，关闭连接
      if (progress.completed || progress.error) {
        clearInterval(interval);
        transcribeProgressMap.delete(sessionId);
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
 * POST /api/transcribe/check
 * 检查 Whisper 是否安装
 */
router.post('/check', async (req, res) => {
  try {
    const installed = await speechToTextService.checkWhisperInstalled();
    res.json({
      success: true,
      installed,
      message: installed 
        ? 'Whisper 已安装，可以进行语音识别'
        : '需要安装 Whisper。请运行: pip install openai-whisper'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/transcribe/audio
 * 音频转文本（完整流程）
 */
router.post('/audio', async (req, res) => {
  let tempVideoFile = null;
  let tempAudioFile = null;

  try {
    const { url, format = 'mp3', sessionId, modelSize = 'tiny' } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: '请提供视频 URL'
      });
    }

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: '缺少 sessionId'
      });
    }

    // 检查 Whisper
    const whisperInstalled = await speechToTextService.checkWhisperInstalled();
    if (!whisperInstalled) {
      return res.status(400).json({
        success: false,
        error: 'Whisper 未安装。请运行: pip install openai-whisper'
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
    const textFile = path.join(tempDir, `text_${timestamp}.txt`);

    // 初始化进度
    transcribeProgressMap.set(sessionId, {
      percent: 5,
      status: '准备中...',
      detail: '正在初始化转录任务',
      completed: false,
      error: null
    });

    // 第一步：下载视频
    console.log(`[${timestamp}] 开始下载视频...`);
    transcribeProgressMap.set(sessionId, {
      percent: 10,
      status: '下载视频中...',
      detail: '正在从 CCTV 服务器获取视频流',
      completed: false,
      error: null
    });

    await downloadService.download(url, tempVideoFile, (progress) => {
      const percent = Math.round(10 + progress.progress * 0.2); // 10% - 30%
      transcribeProgressMap.set(sessionId, {
        percent,
        status: '下载视频中...',
        detail: `已下载: ${progress.progress}%`,
        completed: false,
        error: null
      });
    });

    // 第二步：提取音频
    console.log(`[${timestamp}] 开始提取音频...`);
    transcribeProgressMap.set(sessionId, {
      percent: 35,
      status: '提取音频中...',
      detail: '正在从视频中提取音频',
      completed: false,
      error: null
    });

    await ffmpegService.extractAudio(tempVideoFile, tempAudioFile, format, (progress) => {
      const percent = Math.round(35 + (progress.currentTime / 1800) * 15); // 35% - 50%
      transcribeProgressMap.set(sessionId, {
        percent: Math.min(percent, 50),
        status: '提取音频中...',
        detail: `已处理: ${progress.currentTime}秒`,
        completed: false,
        error: null
      });
    });

    // 第三步：语音识别
    console.log(`[${timestamp}] 开始语音识别...`);
    transcribeProgressMap.set(sessionId, {
      percent: 55,
      status: '进行语音识别...',
      detail: '这可能需要几分钟，请耐心等待',
      completed: false,
      error: null
    });

    const text = await speechToTextService.audioToText(tempAudioFile, modelSize, (progress) => {
      transcribeProgressMap.set(sessionId, {
        percent: Math.round(55 + progress.percent * 0.4), // 55% - 95%
        status: progress.status,
        detail: progress.detail,
        completed: false,
        error: null
      });
    });

    // 保存文本文件
    fs.writeFileSync(textFile, text, 'utf-8');

    // 标记完成
    transcribeProgressMap.set(sessionId, {
      percent: 100,
      status: '✓ 转录完成！',
      detail: `生成了 ${text.length} 个字符的文本`,
      completed: true,
      error: null
    });

    // 返回文本文件
    res.setHeader('Content-Disposition', `attachment; filename="transcript_${timestamp}.txt"`);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(text);

    // 清理临时文件
    setTimeout(() => {
      downloadService.deleteFile(tempVideoFile);
      downloadService.deleteFile(tempAudioFile);
      downloadService.deleteFile(textFile);
      console.log(`[${timestamp}] 处理完成，临时文件已清理`);
    }, 2000);

  } catch (error) {
    console.error('转录错误:', error);

    // 清理临时文件
    if (tempVideoFile) downloadService.deleteFile(tempVideoFile);
    if (tempAudioFile) downloadService.deleteFile(tempAudioFile);

    // 更新进度为错误
    if (req.body.sessionId) {
      transcribeProgressMap.set(req.body.sessionId, {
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
        error: error.message || '转录失败'
      });
    }
  }
});

export default router;
