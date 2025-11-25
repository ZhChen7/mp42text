import axios from 'axios';
import { execSync } from 'child_process';

/**
 * CCTV 央视频 URL 解析服务
 * 提取视频元数据和可用清晰度
 */
class CCTVService {
  constructor() {
    this.userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    this.timeout = 30000;
  }

  /**
   * 验证是否为有效的 CCTV URL
   * @param {string} url - 视频 URL
   * @returns {boolean}
   */
  isValidCCTVUrl(url) {
    const cctvPatterns = [
      /cctv\.com/i,
      /央视/i,
      /cctv-?play/i,
      /央视频/i,
      /tv\.cctv\.com/i,
      /cntv\.cn/i,
      /vdn\.apps\.cctv/i,
      /mdn\.reuseabledata/i,
      /\.m3u8/i,
      /\.mp4/i
    ];
    return cctvPatterns.some(pattern => pattern.test(url));
  }

  /**
   * 从 CCTV 详情页提取视频 URL
   * @param {string} url - CCTV 页面 URL
   * @returns {Promise<string>}
   */
  async extractVideoUrlFromPage(url) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': this.userAgent,
          'Referer': 'https://tv.cctv.com/',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        },
        timeout: this.timeout,
        maxRedirects: 5
      });

      const html = response.data;
      
      // 方式1: 查找 JSON-LD 数据
      const jsonLdMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
      if (jsonLdMatch) {
        try {
          const jsonData = JSON.parse(jsonLdMatch[1]);
          if (jsonData.contentUrl) return jsonData.contentUrl;
          if (jsonData.video && jsonData.video.contentUrl) return jsonData.video.contentUrl;
        } catch (e) {
          console.log('JSON-LD 解析失败');
        }
      }

      // 方式2: 查找 meta 标签
      const metaMatch = html.match(/<meta\s+property="og:video"\s+content="([^"]+)"/);
      if (metaMatch) return metaMatch[1];

      // 方式3: 查找视频源配置
      const videoMatch = html.match(/"url":"([^"]*\.mp4[^"]*)"/);
      if (videoMatch) return videoMatch[1];

      // 方式4: 查找视频文件直链
      const mp4Match = html.match(/(https?:\/\/[^\s"']*\.mp4[^\s"']*)/);
      if (mp4Match) return mp4Match[1];

      // 方式5: 查找 m3u8 流媒体
      const m3u8Match = html.match(/(https?:\/\/[^\s"']*\.m3u8[^\s"']*)/);
      if (m3u8Match) return m3u8Match[1];

      return null;
    } catch (error) {
      console.error('提取视频 URL 失败:', error.message);
      return null;
    }
  }

  /**
   * 获取视频信息（通过 FFprobe）
   * @param {string} url - 视频 URL 或页面 URL
   * @returns {Promise<object>}
   */
  async getVideoInfo(url) {
    try {
      let videoUrl = url;

      // 如果是页面链接，先提取视频 URL
      if (url.includes('.shtml') || (url.includes('?') && !url.includes('.m3u8') && !url.includes('.mp4'))) {
        console.log('检测到页面链接，正在提取视频 URL...');
        const extractedUrl = await this.extractVideoUrlFromPage(url);
        if (extractedUrl) {
          videoUrl = extractedUrl;
          console.log('成功提取视频 URL:', videoUrl);
        } else {
          return {
            success: false,
            error: '无法从页面中提取视频链接。CCTV 页面需要浏览器执行 JavaScript 才能获取真实视频 URL。请查看 CCTV_URL_HELP.md 了解如何获取直接链接。',
            hasAudio: false,
            hasVideo: false
          };
        }
      }

      const command = `ffprobe -v error -select_streams v:0 -select_streams a:0 -show_format -show_streams -of json "${videoUrl}"`;

      let output;
      try {
        output = execSync(command, { encoding: 'utf8', timeout: this.timeout });
      } catch (error) {
        return {
          success: false,
          error: `无法读取视频信息: ${error.message}。URL 可能无效或已过期。`,
          hasAudio: false,
          hasVideo: false
        };
      }

      const data = JSON.parse(output);
      
      const hasAudio = data.streams?.some(stream => stream.codec_type === 'audio');
      const hasVideo = data.streams?.some(stream => stream.codec_type === 'video');
      const duration = data.format?.duration ? parseInt(data.format.duration) : 0;

      return {
        success: true,
        streams: data.streams || [],
        hasAudio,
        hasVideo,
        duration: this.formatDuration(duration),
        format: data.format?.format_name || 'unknown'
      };
    } catch (error) {
      console.error('获取视频信息错误:', error);
      return {
        success: false,
        error: error.message,
        hasAudio: false,
        hasVideo: false
      };
    }
  }

  /**
   * 格式化时长
   * @param {number} seconds - 秒数
   * @returns {string}
   */
  formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${minutes}:${String(secs).padStart(2, '0')}`;
  }

  /**
   * 获取质量信息
   * @param {array} streams - FFprobe 流数据
   * @returns {object}
   */
  getQualityInfo(streams) {
    const videoStream = streams?.find(s => s.codec_type === 'video');
    
    if (!videoStream) {
      return {
        resolution: '未知',
        bitrate: '未知'
      };
    }

    const resolution = videoStream.height ? `${videoStream.width || 0}x${videoStream.height}` : '未知';
    const bitrate = videoStream.bit_rate ? `${Math.round(videoStream.bit_rate / 1000)} kbps` : '未知';

    return {
      resolution,
      bitrate
    };
  }
}

export default new CCTVService();
