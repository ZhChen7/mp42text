import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

/**
 * 视频下载服务
 * 支持大文件流下载和进度追踪
 * 支持 m3u8 HLS 流媒体转换
 */
class DownloadService {
  constructor() {
    this.userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    this.ffmpegPath = process.env.FFMPEG_PATH || 'ffmpeg';
  }

  /**
   * 判断 URL 是否为 m3u8 文件
   * @param {string} url - URL
   * @returns {boolean}
   */
  isM3U8(url) {
    return url.includes('.m3u8') || url.toLowerCase().includes('playlist');
  }

  /**
   * 使用 FFmpeg 下载并转换 m3u8 为 mp4
   * @param {string} url - m3u8 URL
   * @param {string} outputPath - 输出文件路径
   * @param {function} onProgress - 进度回调
   * @returns {Promise<string>}
   */
  async downloadM3U8ToMp4(url, outputPath, onProgress) {
    return new Promise((resolve, reject) => {
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // FFmpeg 命令：下载 m3u8 并转换为 mp4
      const command = `ffmpeg -i "${url}" -c copy -bsf:a aac_adtstoasc -y "${outputPath}"`;

      console.log('执行 FFmpeg 命令: ffmpeg -i <url> -c copy -bsf:a aac_adtstoasc -y <output>');

      const ffmpeg = spawn(this.ffmpegPath, [
        '-i', url,
        '-c', 'copy',
        '-bsf:a', 'aac_adtstoasc',
        '-y',
        outputPath
      ], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stderr = '';
      const timeoutMs = parseInt(process.env.DOWNLOAD_TIMEOUT || 600000);
      const startTime = Date.now();

      ffmpeg.stderr.on('data', (data) => {
        stderr += data.toString();
        
        // 解析进度
        const durationMatch = stderr.match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
        const timeMatch = stderr.match(/time=(\d+):(\d+):(\d+\.\d+)/);

        if (durationMatch && timeMatch) {
          const totalSeconds = 
            parseInt(durationMatch[1]) * 3600 +
            parseInt(durationMatch[2]) * 60 +
            parseFloat(durationMatch[3]);

          const currentSeconds =
            parseInt(timeMatch[1]) * 3600 +
            parseInt(timeMatch[2]) * 60 +
            parseFloat(timeMatch[3]);

          const progress = Math.round((currentSeconds / totalSeconds) * 100);
          
          if (onProgress) {
            onProgress({
              progress: Math.min(progress, 99),
              stage: 'converting_m3u8'
            });
          }

          console.log(`m3u8 转换进度: ${progress}%`);
        }
      });

      ffmpeg.on('close', (code) => {
        if (code === 0) {
          if (onProgress) {
            onProgress({ progress: 100, stage: 'converting_m3u8' });
          }
          resolve(outputPath);
        } else {
          reject(new Error(`FFmpeg 转换 m3u8 失败 (代码 ${code}): ${stderr}`));
        }
      });

      ffmpeg.on('error', (error) => {
        reject(new Error(`启动 FFmpeg 失败: ${error.message}。请安装 FFmpeg 并确保其在系统 PATH 中，或在环境变量中设置 FFMPEG_PATH 指向可执行文件`));
      });

      // 设置超时
      setTimeout(() => {
        if (!ffmpeg.killed) {
          ffmpeg.kill();
          reject(new Error('m3u8 下载转换超时'));
        }
      }, timeoutMs);
    });
  }

  /**
   * 下载视频文件
   * 自动检测 m3u8 并使用 FFmpeg 转换
   * @param {string} url - 视频 URL (mp4 或 m3u8)
   * @param {string} outputPath - 输出文件路径
   * @param {function} onProgress - 进度回调
   * @returns {Promise<string>}
   */
  async download(url, outputPath, onProgress) {
    try {
      // 如果是 m3u8，使用 FFmpeg 转换
      if (this.isM3U8(url)) {
        console.log('检测到 m3u8 流媒体，使用 FFmpeg 转换...');
        return await this.downloadM3U8ToMp4(url, outputPath, onProgress);
      }

      // 否则使用标准下载
      return await this.downloadDirect(url, outputPath, onProgress);
    } catch (error) {
      throw new Error(`下载失败: ${error.message}`);
    }
  }

  /**
   * 直接下载文件
   * @param {string} url - 文件 URL
   * @param {string} outputPath - 输出文件路径
   * @param {function} onProgress - 进度回调
   * @returns {Promise<string>}
   */
  async downloadDirect(url, outputPath, onProgress) {
    try {
      // 创建输出目录
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const response = await axios.get(url, {
        responseType: 'stream',
        headers: {
          'User-Agent': this.userAgent,
          'Referer': 'https://www.cctv.com/',
          'Accept': '*/*',
          'Accept-Encoding': 'gzip, deflate, br'
        },
        timeout: parseInt(process.env.DOWNLOAD_TIMEOUT || 600000)
      });

      const totalLength = parseInt(response.headers['content-length'], 10);
      let downloadedLength = 0;

      const file = fs.createWriteStream(outputPath);
      
      response.data.on('data', (chunk) => {
        downloadedLength += chunk.length;
        if (onProgress) {
          onProgress({
            downloaded: downloadedLength,
            total: totalLength,
            progress: Math.round((downloadedLength / totalLength) * 100)
          });
        }
      });

      return new Promise((resolve, reject) => {
        response.data.pipe(file);
        
        file.on('finish', () => {
          file.close();
          resolve(outputPath);
        });

        file.on('error', (err) => {
          file.close();
          fs.unlink(outputPath, () => {});
          reject(err);
        });

        response.data.on('error', (err) => {
          file.close();
          fs.unlink(outputPath, () => {});
          reject(err);
        });
      });
    } catch (error) {
      throw new Error(`直接下载失败: ${error.message}`);
    }
  }

  /**
   * 验证文件是否存在
   * @param {string} filePath - 文件路径
   * @returns {boolean}
   */
  fileExists(filePath) {
    return fs.existsSync(filePath);
  }

  /**
   * 删除文件
   * @param {string} filePath - 文件路径
   */
  deleteFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error(`删除文件失败: ${filePath}`, error);
    }
  }
}

export default new DownloadService();
