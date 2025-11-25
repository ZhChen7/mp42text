import { spawn } from 'child_process';
import path from 'path';

/**
 * FFmpeg 音频提取服务
 * 支持多种音频格式输出
 */
class FFmpegService {
  constructor() {
    this.ffmpegPath = process.env.FFMPEG_PATH || 'ffmpeg';
  }

  /**
   * 提取音频
   * @param {string} inputPath - 输入视频路径
   * @param {string} outputPath - 输出音频路径
   * @param {string} format - 输出格式 (mp3, wav, aac, m4a)
   * @param {function} onProgress - 进度回调
   * @returns {Promise<string>}
   */
  async extractAudio(inputPath, outputPath, format = 'mp3', onProgress) {
    return new Promise((resolve, reject) => {
      const args = this.buildFFmpegArgs(inputPath, outputPath, format);

      const ffmpeg = spawn(this.ffmpegPath, args, {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stderr = '';

      ffmpeg.stderr.on('data', (data) => {
        stderr += data.toString();
        if (onProgress) {
          this.parseProgress(stderr, onProgress);
        }
      });

      ffmpeg.on('close', (code) => {
        if (code === 0) {
          resolve(outputPath);
        } else {
          reject(new Error(`FFmpeg 处理失败: ${stderr}`));
        }
      });

      ffmpeg.on('error', (error) => {
        reject(new Error(`启动 FFmpeg 失败: ${error.message}`));
      });

      // 设置超时
      const timeout = parseInt(process.env.EXTRACTION_TIMEOUT || 600000);
      setTimeout(() => {
        if (ffmpeg.killed === false) {
          ffmpeg.kill();
          reject(new Error('音频提取超时'));
        }
      }, timeout);
    });
  }

  /**
   * 构建 FFmpeg 命令行参数
   * @param {string} inputPath - 输入路径
   * @param {string} outputPath - 输出路径
   * @param {string} format - 输出格式
   * @returns {array}
   */
  buildFFmpegArgs(inputPath, outputPath, format) {
    const args = [
      '-i', inputPath,
      '-vn', // 不处理视频
      '-acodec', 'libmp3lame', // 使用 MP3 编码器
      '-ab', '192k', // 比特率
      '-y', // 覆盖输出文件
      outputPath
    ];

    // 根据格式调整参数
    if (format === 'wav') {
      args[3] = 'pcm_s16le';
      args.splice(5, 3);
    } else if (format === 'aac') {
      args[3] = 'aac';
      args[5] = '128k';
    } else if (format === 'm4a') {
      args[3] = 'aac';
      args[5] = '128k';
    }

    return args;
  }

  /**
   * 解析 FFmpeg 进度输出
   * @param {string} stderr - stderr 输出
   * @param {function} onProgress - 进度回调
   */
  parseProgress(stderr, onProgress) {
    const timeMatch = stderr.match(/time=(\d+):(\d+):(\d+\.\d+)/);
    
    if (timeMatch) {
      const hours = parseInt(timeMatch[1]);
      const minutes = parseInt(timeMatch[2]);
      const seconds = parseFloat(timeMatch[3]);
      
      const totalSeconds = hours * 3600 + minutes * 60 + seconds;
      
      onProgress({
        currentTime: totalSeconds,
        stage: 'extracting'
      });
    }
  }
}

export default new FFmpegService();
