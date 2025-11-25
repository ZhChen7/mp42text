/**
 * 分享功能测试（开发用）
 * 用于验证分享功能是否正常工作
 */

import express from 'express';

const router = express.Router();

/**
 * GET /api/share-test
 * 获取分享功能测试信息
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      description: '微信分享功能测试',
      endpoints: [
        {
          method: 'POST',
          path: '/api/share',
          description: '创建分享链接',
          example: {
            folderName: 'transcript_abc123de_20251125_135500',
            title: 'AI 总结标题',
            description: '总结描述'
          }
        },
        {
          method: 'GET',
          path: '/api/share/:shareId',
          description: '获取分享数据（JSON）'
        },
        {
          method: 'GET',
          path: '/share/:shareId/html',
          description: '获取分享页面（HTML）'
        },
        {
          method: 'DELETE',
          path: '/api/share/:shareId',
          description: '删除分享链接'
        }
      ],
      dataDir: 'backend/shares/',
      storageFormat: 'JSON',
      notes: [
        '分享链接永不过期',
        '支持自动统计浏览次数',
        '支持 Markdown 到 HTML 转换',
        '微信浏览器完全兼容'
      ]
    }
  });
});

/**
 * GET /api/share-test/demo
 * 获取演示数据
 */
router.get('/demo', (req, res) => {
  res.json({
    success: true,
    data: {
      shareId: 'demo12345',
      title: 'CCTV 央视频新闻总结示例',
      description: '这是一份高质量的 AI 总结示例，展示分享功能的完整效果',
      createdAt: new Date().toISOString(),
      views: 42,
      preview: {
        mainThesis: '本期央视新闻重点关注国家发展战略，强调创新驱动的重要性',
        background: '在全球竞争日益激烈的背景下，国家战略地位提升',
        problems: [
          '技术创新能力需进一步提升',
          '人才队伍建设仍需加强',
          '产业升级面临新的挑战'
        ],
        suggestions: [
          '加大研发投入，支持技术创新',
          '完善人才培养和引进机制',
          '推进产业结构优化升级'
        ],
        significance: '此次讲话为国家发展指明了方向，对各领域工作具有重要指导意义'
      }
    }
  });
});

/**
 * POST /api/share-test/validate
 * 验证分享链接格式
 */
router.post('/validate', (req, res) => {
  const { shareId, folderName, title } = req.body;

  const errors = [];
  
  if (!shareId || !/^[a-z0-9]{8}$/.test(shareId)) {
    errors.push('shareId 必须是 8 位字母数字组合');
  }
  
  if (!folderName || !/^transcript_[a-z0-9]{8}_\d{8}_\d{6}$/.test(folderName)) {
    errors.push('folderName 格式不正确，应为: transcript_<hash>_<date>_<time>');
  }
  
  if (!title || title.length < 2 || title.length > 100) {
    errors.push('title 长度应在 2-100 个字符之间');
  }

  if (errors.length > 0) {
    return res.json({
      success: false,
      errors: errors
    });
  }

  res.json({
    success: true,
    message: '✓ 格式验证通过'
  });
});

export default router;
