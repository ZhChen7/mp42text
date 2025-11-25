import express from 'express';
import archiveService from '../services/archiveService.js';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

// 内存中存储分享链接映射（实际应该用数据库）
const shareLinks = new Map();
const SHARE_DIR = path.join(__dirname, '../../backend/shares');

// 确保分享目录存在
if (!fs.existsSync(SHARE_DIR)) {
  fs.mkdirSync(SHARE_DIR, { recursive: true });
}

/**
 * POST /api/share
 * 为归档创建分享链接
 * Body: { folderName, title, description }
 */
router.post('/', (req, res) => {
  try {
    const { folderName, title, description } = req.body;

    if (!folderName) {
      return res.status(400).json({
        success: false,
        error: '缺少 folderName 参数'
      });
    }

    // 验证归档是否存在
    const archiveContent = archiveService.getArchiveContent(folderName);
    if (!archiveContent) {
      return res.status(404).json({
        success: false,
        error: '归档不存在'
      });
    }

    // 生成分享 ID
    const shareId = uuidv4().slice(0, 8);
    const shareLink = `/share/${shareId}`;

    // 保存分享信息
    const shareData = {
      id: shareId,
      folderName: folderName,
      title: title || `AI 总结 - ${folderName}`,
      description: description || '这是一份精心总结的内容，欢迎查看',
      createdAt: new Date().toISOString(),
      views: 0,
      expiresAt: null // 可设置过期时间
    };

    shareLinks.set(shareId, shareData);

    // 保存到文件系统（持久化）
    const shareFile = path.join(SHARE_DIR, `${shareId}.json`);
    fs.writeFileSync(shareFile, JSON.stringify(shareData, null, 2));

    res.json({
      success: true,
      data: {
        shareId: shareId,
        shareLink: shareLink,
        fullUrl: `${req.protocol}://${req.get('host')}${shareLink}`,
        title: shareData.title
      },
      message: '✓ 分享链接已生成'
    });
  } catch (error) {
    console.error('创建分享链接失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/share/:shareId
 * 获取分享内容（API 端点，用于前端加载）
 */
router.get('/:shareId', (req, res) => {
  try {
    const { shareId } = req.params;

    // 从内存或文件读取
    let shareData = shareLinks.get(shareId);
    if (!shareData) {
      const shareFile = path.join(SHARE_DIR, `${shareId}.json`);
      if (fs.existsSync(shareFile)) {
        shareData = JSON.parse(fs.readFileSync(shareFile, 'utf-8'));
        shareLinks.set(shareId, shareData);
      }
    }

    if (!shareData) {
      return res.status(404).json({
        success: false,
        error: '分享链接不存在或已过期'
      });
    }

    // 获取归档内容
    const archiveContent = archiveService.getArchiveContent(shareData.folderName);
    if (!archiveContent) {
      return res.status(404).json({
        success: false,
        error: '关联的归档已被删除'
      });
    }

    // 更新浏览次数
    shareData.views = (shareData.views || 0) + 1;
    fs.writeFileSync(
      path.join(SHARE_DIR, `${shareId}.json`),
      JSON.stringify(shareData, null, 2)
    );

    res.json({
      success: true,
      data: {
        title: shareData.title,
        description: shareData.description,
        createdAt: shareData.createdAt,
        views: shareData.views,
        archive: archiveContent
      }
    });
  } catch (error) {
    console.error('获取分享内容失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /share/:shareId/html
 * 获取分享的 HTML 页面（微信友好格式）
 */
router.get('/:shareId/html', (req, res) => {
  try {
    const { shareId } = req.params;

    // 获取分享数据
    let shareData = shareLinks.get(shareId);
    if (!shareData) {
      const shareFile = path.join(SHARE_DIR, `${shareId}.json`);
      if (fs.existsSync(shareFile)) {
        shareData = JSON.parse(fs.readFileSync(shareFile, 'utf-8'));
      }
    }

    if (!shareData) {
      return res.status(404).send('<h1>❌ 分享链接不存在或已过期</h1>');
    }

    // 获取归档内容
    const archiveContent = archiveService.getArchiveContent(shareData.folderName);
    if (!archiveContent) {
      return res.status(404).send('<h1>❌ 关联的归档已被删除</h1>');
    }

    // 生成 HTML 内容
    const html = generateShareHTML(shareData, archiveContent);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (error) {
    console.error('生成 HTML 失败:', error);
    res.status(500).send(`<h1>❌ 服务器错误: ${error.message}</h1>`);
  }
});

/**
 * DELETE /api/share/:shareId
 * 删除分享链接
 */
router.delete('/:shareId', (req, res) => {
  try {
    const { shareId } = req.params;

    shareLinks.delete(shareId);

    const shareFile = path.join(SHARE_DIR, `${shareId}.json`);
    if (fs.existsSync(shareFile)) {
      fs.unlinkSync(shareFile);
    }

    res.json({
      success: true,
      message: '✓ 分享链接已删除'
    });
  } catch (error) {
    console.error('删除分享链接失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 生成微信友好的 HTML 页面
 */
function generateShareHTML(shareData, archiveContent) {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const escapedContent = (text) => {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  let summaryHTML = '';
  if (archiveContent.summary) {
    const summary = archiveContent.summary;

    if (summary.mainThesis) {
      summaryHTML += `
        <section class="section">
          <h3 class="section-title">📌 主旨论点</h3>
          <p class="section-content">${escapedContent(summary.mainThesis)}</p>
        </section>`;
    }

    if (summary.background) {
      summaryHTML += `
        <section class="section">
          <h3 class="section-title">📊 背景现状</h3>
          <p class="section-content">${escapedContent(summary.background)}</p>
        </section>`;
    }

    if (summary.problems && summary.problems.length > 0) {
      summaryHTML += `
        <section class="section">
          <h3 class="section-title">⚠️ 存在的问题</h3>
          <ul class="item-list">
            ${summary.problems.map(p => `<li>${escapedContent(p)}</li>`).join('')}
          </ul>
        </section>`;
    }

    if (summary.suggestions && summary.suggestions.length > 0) {
      summaryHTML += `
        <section class="section">
          <h3 class="section-title">💡 对策建议</h3>
          <ul class="item-list">
            ${summary.suggestions.map(s => `<li>${escapedContent(s)}</li>`).join('')}
          </ul>
        </section>`;
    }

    if (summary.significance) {
      summaryHTML += `
        <section class="section">
          <h3 class="section-title">🎯 价值启示</h3>
          <p class="section-content">${escapedContent(summary.significance)}</p>
        </section>`;
    }
  }

  let textHTML = '';
  if (archiveContent.text) {
    // 限制显示长度，完整内容可下载
    const preview = archiveContent.text.substring(0, 500);
    const isLong = archiveContent.text.length > 500;
    textHTML = `
      <section class="section">
        <h3 class="section-title">📄 完整转录${isLong ? ' (预览)' : ''}</h3>
        <div class="text-preview">
          <p>${escapedContent(preview)}${isLong ? '...' : ''}</p>
          ${isLong ? '<p class="note">完整内容请点击下方下载按钮</p>' : ''}
        </div>
      </section>`;
  }

  const downloadUrl = `/api/archive/${shareData.folderName}/export?format=text`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
  <meta name="description" content="${escapedContent(shareData.description)}">
  <meta property="og:title" content="${escapedContent(shareData.title)}">
  <meta property="og:description" content="${escapedContent(shareData.description)}">
  <meta property="og:type" content="website">
  <title>${escapedContent(shareData.title)}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
      background: #f5f5f5;
      color: #333;
      line-height: 1.6;
    }

    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px 16px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .header h1 {
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 8px;
      word-break: break-word;
    }

    .header p {
      font-size: 14px;
      opacity: 0.9;
      margin-bottom: 12px;
    }

    .header .meta {
      font-size: 12px;
      opacity: 0.8;
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }

    .content {
      padding: 16px;
    }

    .section {
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #eee;
    }

    .section:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #667eea;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .section-content {
      font-size: 14px;
      color: #555;
      line-height: 1.8;
      margin-bottom: 8px;
    }

    .item-list {
      list-style: none;
      padding: 0;
    }

    .item-list li {
      font-size: 14px;
      color: #555;
      line-height: 1.8;
      margin-bottom: 12px;
      padding-left: 24px;
      position: relative;
    }

    .item-list li:before {
      content: '•';
      position: absolute;
      left: 8px;
      color: #667eea;
      font-weight: bold;
    }

    .text-preview {
      background: #f9f9f9;
      padding: 12px;
      border-radius: 4px;
      border-left: 3px solid #667eea;
    }

    .text-preview p {
      font-size: 13px;
      color: #666;
      line-height: 1.8;
      white-space: pre-wrap;
      word-break: break-word;
      margin-bottom: 8px;
    }

    .text-preview .note {
      font-size: 12px;
      color: #999;
      font-style: italic;
      margin-top: 8px;
    }

    .footer {
      padding: 16px;
      background: #f9f9f9;
      border-top: 1px solid #eee;
      text-align: center;
    }

    .button-group {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
    }

    .btn {
      flex: 1;
      min-width: 100px;
      padding: 12px 16px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .btn-primary {
      background: #667eea;
      color: white;
    }

    .btn-primary:active {
      background: #5568d3;
      transform: scale(0.98);
    }

    .btn-secondary {
      background: #e0e7ff;
      color: #667eea;
    }

    .btn-secondary:active {
      background: #c7d2fd;
      transform: scale(0.98);
    }

    .tip {
      background: #fff3cd;
      border: 1px solid #ffc107;
      border-radius: 4px;
      padding: 12px;
      font-size: 13px;
      color: #856404;
      margin-top: 16px;
    }

    @media (max-width: 480px) {
      .container {
        border-radius: 0;
      }

      .header {
        padding: 16px 12px;
      }

      .header h1 {
        font-size: 20px;
      }

      .button-group {
        gap: 6px;
      }

      .btn {
        min-width: 80px;
        padding: 10px 12px;
        font-size: 13px;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapedContent(shareData.title)}</h1>
    <p>${escapedContent(shareData.description)}</p>
    <div class="meta">
      <span>📅 ${formatDate(shareData.createdAt)}</span>
      <span>👁️ ${shareData.views || 1} 次查看</span>
    </div>
  </div>

  <div class="container">
    <div class="content">
      ${summaryHTML}
      ${textHTML}
    </div>

    <div class="footer">
      <div class="button-group">
        <a href="${downloadUrl}" class="btn btn-primary" download>
          ⬇️ 下载完整版
        </a>
        <button class="btn btn-secondary" onclick="copyToClipboard()">
          📋 复制内容
        </button>
      </div>
      <div class="tip">
        💡 使用 CCTV 央视频音频提取工具生成
      </div>
    </div>
  </div>

  <script>
    function copyToClipboard() {
      const text = document.body.innerText;
      navigator.clipboard.writeText(text).then(() => {
        alert('✓ 内容已复制到剪贴板');
      }).catch(err => {
        alert('❌ 复制失败: ' + err);
      });
    }
  </script>
</body>
</html>`;
}

export default router;
