import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cctvService from '../services/cctvService.js';
import downloadService from '../services/downloadService.js';
import ffmpegService from '../services/ffmpegService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

const SUPPORTED_FORMATS = ['mp3', 'wav', 'aac', 'm4a'];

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

/**
 * POST /api/extract/info
 * 获取视频信息
 */
router.post('/info', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: '请提供视频 URL'
      });
    }

    // 验证 CCTV URL
    if (!cctvService.isValidCCTVUrl(url)) {
      return res.status(400).json({
        success: false,
        error: '仅支持 CCTV 央视频链接'
      });
    }

    // 获取视频信息
    const videoInfo = await cctvService.getVideoInfo(url);

    if (!videoInfo.success) {
      return res.status(400).json({
        success: false,
        error: videoInfo.error || '无法解析视频信息，请检查 URL 是否正确或视频是否可访问'
      });
    }

    if (!videoInfo.hasAudio) {
      return res.status(400).json({
        success: false,
        error: '该视频不包含音频流'
      });
    }

    const qualityInfo = cctvService.getQualityInfo(videoInfo.streams);

    return res.json({
      success: true,
      data: {
        url,
        duration: videoInfo.duration,
        quality: qualityInfo,
        formats: SUPPORTED_FORMATS
      }
    });
  } catch (error) {
    console.error('获取视频信息错误:', error);
    return res.status(500).json({
      success: false,
      error: '服务器错误: ' + error.message
    });
  }
});

/**
 * POST /api/extract/audio
 * 提取音频
 */
router.post('/audio', async (req, res) => {
  let tempVideoFile = null;
  let tempAudioFile = null;

  try {
    const { url, format } = req.body;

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
    const videoExt = '.mp4';
    tempVideoFile = path.join(tempDir, `video_${timestamp}${videoExt}`);
    tempAudioFile = path.join(tempDir, `audio_${timestamp}.${format}`);

    // 设置响应流
    res.setHeader('Content-Disposition', `attachment; filename="audio_${timestamp}.${format}"`);
    res.setHeader('Content-Type', getMimeType(format));

    // 第一步：下载视频
    console.log(`[${timestamp}] 开始下载视频...`);
    await downloadService.download(url, tempVideoFile, (progress) => {
      console.log(`下载进度: ${progress.progress}%`);
    });

    // 第二步：提取音频
    console.log(`[${timestamp}] 开始提取音频...`);
    await ffmpegService.extractAudio(tempVideoFile, tempAudioFile, format, (progress) => {
      console.log(`提取进度: ${progress.currentTime}s`);
    });

    // 第三步：发送文件
    const audioStream = fs.createReadStream(tempAudioFile);
    audioStream.pipe(res);

    audioStream.on('end', () => {
      // 清理临时文件
      downloadService.deleteFile(tempVideoFile);
      downloadService.deleteFile(tempAudioFile);
      console.log(`[${timestamp}] 处理完成，临时文件已清理`);
    });

    audioStream.on('error', (error) => {
      downloadService.deleteFile(tempVideoFile);
      downloadService.deleteFile(tempAudioFile);
      console.error('文件流错误:', error);
    });

  } catch (error) {
    console.error('提取音频错误:', error);
    
    // 清理临时文件
    if (tempVideoFile) downloadService.deleteFile(tempVideoFile);
    if (tempAudioFile) downloadService.deleteFile(tempAudioFile);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: error.message || '音频提取失败'
      });
    }
  }
});

export default router;
