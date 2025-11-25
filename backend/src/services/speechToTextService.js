import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

// 繁体转简体字典（常用字）
const TRADITIONAL_TO_SIMPLIFIED = {
  '為': '为', '義': '义', '與': '与', '歡': '欢', '節': '节',
  '學': '学', '問': '问', '國': '国', '長': '长', '經': '经',
  '視': '视', '說': '说', '對': '对', '業': '业', '時': '时',
  '對': '对', '體': '体', '現': '现', '無': '无', '來': '来',
  '實': '实', '電': '电', '個': '个', '進': '进', '動': '动',
  '會': '会', '應': '应', '製': '制', '器': '器', '機': '机',
  '傳': '传', '通': '通', '網': '网', '訊': '讯', '媒': '媒',
  '數': '数', '據': '据', '裡': '里', '圖': '图', '象': '象',
  '統': '统', '計': '计', '結': '结', '論': '论', '識': '识',
  '知': '知', '識': '识', '提': '提', '供': '供', '便': '便',
  '利': '利', '參': '参', '考': '考', '資': '资', '料': '料',
  '觀': '观', '點': '点', '內': '内', '部': '部', '組': '组',
  '織': '织', '社': '社', '團': '团', '協': '协', '調': '调',
  '會': '会', '議': '议', '討': '讨', '論': '论', '決': '决',
  '定': '定', '執': '执', '行': '行', '計': '计', '劃': '划',
  '負': '负', '責': '责', '擔': '担', '當': '当', '承': '承',
  '擔': '担', '支': '支', '持': '持', '贊': '赞', '同': '同',
  '反': '反', '對': '对', '相': '相', '同': '同', '不': '不',
  '同': '同', '各': '各', '自': '自', '不': '不', '同': '同',
  '特': '特', '色': '色', '鮮': '鲜', '明': '明', '獨': '独',
  '特': '特', '風': '风', '格': '格', '設': '设', '計': '计',
  '構': '构', '思': '思', '想': '想', '創': '创', '新': '新',
  '發': '发', '展': '展', '進': '进', '步': '步', '改': '改',
  '革': '革', '完': '完', '善': '善', '優': '优', '化': '化',
  '提': '提', '高': '高', '增': '增', '強': '强', '加': '加',
  '強': '强', '鞏': '巩', '固': '固', '美': '美', '化': '化',
  '淨': '净', '化': '化', '綠': '绿', '色': '色', '環': '环',
  '保': '保', '衛': '卫', '護': '护', '生': '生', '態': '态',
  '環': '环', '境': '境', '減': '减', '少': '少', '污': '污',
  '染': '染', '排': '排', '放': '放', '廢': '废', '棄': '弃'
};

function convertTraditionalToSimplified(text) {
  if (!text) return text;
  
  let result = '';
  for (let char of text) {
    result += TRADITIONAL_TO_SIMPLIFIED[char] || char;
  }
  return result;
}

/**
 * 语音识别服务
 * 使用本地 whisper 模型将音频转换为文本
 */
class SpeechToTextService {
  constructor() {
    // whisper 命令路径（需要在系统中安装）
    // 优先级: 环境变量 > 完整路径 > 系统命令
  this.whisperCmd = process.env.WHISPER_CMD 
    || 'C:\\Users\\Administrator\\AppData\\Local\\Programs\\Python\\Python313\\Scripts\\whisper.exe' 
    || 'whisper';
    // 模型大小: tiny, base, small, medium, large
    // 注意：tiny 模型速度最快（推荐Mac使用），base 模型精度较好但较慢
    this.modelSize = process.env.WHISPER_MODEL || 'tiny';
    // 输出语言（中文）
    this.language = 'zh';
  }

  /**
   * 检查 whisper 是否已安装
   */
  async checkWhisperInstalled() {
    return new Promise((resolve) => {
      const whisper = spawn(this.whisperCmd, ['--version']);
      let output = '';
      let hasOutput = false;

      whisper.stdout.on('data', (data) => {
        output += data.toString();
        hasOutput = true;
      });

      whisper.stderr.on('data', (data) => {
        output += data.toString();
        hasOutput = true;
      });

      whisper.on('close', (code) => {
        // code 0: 正常退出
        // code 2: 缺少参数（但说明命令存在）
        if (hasOutput && (code === 0 || code === 2)) {
          console.log('✓ Whisper 已安装');
          resolve(true);
        } else {
          console.log('Whisper 检查失败，尝试查找其他路径...');
          this.tryAlternativePaths().then(resolve);
        }
      });

      whisper.on('error', (err) => {
        console.log('Whisper 启动错误:', err.message);
        this.tryAlternativePaths().then(resolve);
      });

      // 5秒超时
      setTimeout(() => {
        whisper.kill();
        if (!hasOutput) {
          this.tryAlternativePaths().then(resolve);
        }
      }, 5000);
    });
  }

  /**
   * 尝试其他可能的 whisper 路径
   */
  async tryAlternativePaths() {
    const paths = [
      '/usr/local/bin/whisper',
      '/usr/bin/whisper',
      '/opt/homebrew/bin/whisper',
      '/Users/zhouchen/Library/Python/3.9/bin/whisper'
    ];

    for (const tryPath of paths) {
      const found = await this.checkPath(tryPath);
      if (found) {
        console.log('✓ 在', tryPath, '找到 whisper');
        this.whisperCmd = tryPath;
        return true;
      }
    }

    return false;
  }

  /**
   * 检查指定路径是否存在并可执行
   */
  checkPath(tryPath) {
    return new Promise((resolve) => {
      const whisper = spawn(tryPath, ['--version']);
      let hasOutput = false;

      whisper.stdout.on('data', () => {
        hasOutput = true;
      });

      whisper.stderr.on('data', () => {
        hasOutput = true;
      });

      whisper.on('close', (code) => {
        resolve(hasOutput && (code === 0 || code === 2));
      });

      whisper.on('error', () => {
        resolve(false);
      });

      setTimeout(() => {
        whisper.kill();
        resolve(false);
      }, 3000);
    });
  }

  /**
   * 将音频转换为文本
   * @param {string} audioPath - 音频文件路径
   * @param {string} modelSize - 模型大小 (tiny|base|small|medium|large)
   * @param {function} onProgress - 进度回调
   * @returns {Promise<string>} - 识别结果文本
   */
  async audioToText(audioPath, modelSize = 'tiny', onProgress) {
    return new Promise((resolve, reject) => {
      try {
        if (!fs.existsSync(audioPath)) {
          throw new Error(`音频文件不存在: ${audioPath}`);
        }

        // 设置输出目录
        const outputDir = path.dirname(audioPath);
        const fileName = path.basename(audioPath, path.extname(audioPath));
        const outputPath = path.join(outputDir, fileName);

        console.log(`开始语音识别: ${audioPath}`);
        console.log(`输出路径: ${outputPath}`);

        if (onProgress) {
          onProgress({
            percent: 10,
            status: '初始化识别引擎...',
            detail: '准备加载模型'
          });
        }

        // 构建参数
        const args = [
          audioPath,
          '--model', modelSize || this.modelSize,
          '--language', this.language,
          '--output_format', 'txt',
          '--output_dir', outputDir
        ];

        console.log(`执行 whisper: ${this.whisperCmd} ${args.join(' ')}`);

        // 启动 whisper 进程
        const whisper = spawn(this.whisperCmd, args);
        let stdout = '';
        let stderr = '';

        whisper.stdout.on('data', (data) => {
          stdout += data.toString();
          console.log('Whisper 输出:', data.toString());
        });

        whisper.stderr.on('data', (data) => {
          stderr += data.toString();
          console.log('Whisper 日志:', data.toString());
          
          // 更新进度（从 stderr 提取进度信息）
          if (onProgress && data.toString().includes('%')) {
            const percentMatch = data.toString().match(/(\d+)%/);
            if (percentMatch) {
              const percent = 55 + Math.round(parseInt(percentMatch[1]) * 0.4);
              onProgress({
                percent: Math.min(percent, 95),
                status: '进行语音识别...',
                detail: data.toString().trim().substring(0, 100)
              });
            }
          }
        });

        // 定时更新进度，即使没有新的日志输出
        let lastReportedPercent = 55;
        const progressInterval = setInterval(() => {
          if (lastReportedPercent < 95) {
            lastReportedPercent += 2; // 每秒增加2%
            if (onProgress) {
              onProgress({
                percent: Math.min(lastReportedPercent, 95),
                status: '进行语音识别...',
                detail: '处理中（Whisper 模型加载和转录需要较长时间）...'
              });
            }
          }
        }, 1000);

        whisper.on('close', (code) => {
          clearInterval(progressInterval);
          
          if (code === 0) {
            if (onProgress) {
              onProgress({
                percent: 90,
                status: '处理识别结果...',
                detail: '正在读取文本结果'
              });
            }

            // 读取输出文本文件
            const txtFile = `${outputPath}.txt`;
            
            // 重试读取文件（可能需要一点时间才能写入）
            const maxRetries = 10;
            let retries = 0;

            const tryReadFile = () => {
              if (fs.existsSync(txtFile)) {
                let text = fs.readFileSync(txtFile, 'utf-8');
                // 转换繁体字为简体字
                text = convertTraditionalToSimplified(text);
                if (onProgress) {
                  onProgress({
                    percent: 100,
                    status: '✓ 识别完成',
                    detail: `识别了 ${text.length} 个字符`
                  });
                }
                this.cleanupFiles(outputPath);
                resolve(text);
              } else if (retries < maxRetries) {
                retries++;
                setTimeout(tryReadFile, 1000);
              } else {
                reject(new Error(`识别失败：未生成输出文件 ${txtFile}`));
              }
            };

            tryReadFile();
          } else {
            clearInterval(progressInterval);
            reject(new Error(`Whisper 进程异常退出 (code: ${code}): ${stderr}`));
          }
        });

        whisper.on('error', (error) => {
          reject(new Error(`Whisper 启动失败: ${error.message}`));
        });

      } catch (error) {
        console.error('语音识别错误:', error);
        reject(new Error(`语音识别失败: ${error.message}`));
      }
    });
  }

  /**
   * 清理识别生成的中间文件
   */
  cleanupFiles(basePath) {
    const extensions = ['.txt', '.vtt', '.srt', '.tsv', '.json'];
    extensions.forEach(ext => {
      const filePath = basePath + ext;
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log(`已删除: ${filePath}`);
        }
      } catch (error) {
        console.log(`删除文件失败: ${filePath}`, error);
      }
    });
  }

  /**
   * 获取支持的语言列表
   */
  getSupportedLanguages() {
    return {
      'zh': '中文',
      'en': 'English',
      'ja': '日本語',
      'ko': '한국어',
      'ru': 'Русский',
      'es': 'Español',
      'fr': 'Français',
      'de': 'Deutsch',
      'it': 'Italiano',
      'pt': 'Português',
      'pl': 'Polski'
    };
  }
}

export default new SpeechToTextService();
