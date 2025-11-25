import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import extractRouter from './routes/extract.js';
import progressRouter from './routes/progress.js';
import transcribeRouter from './routes/transcribe.js';
import summarizeRouter from './routes/summarize.js';
import historyRouter from './routes/history.js';
import archiveRouter from './routes/archive.js';
import shareRouter from './routes/share.js';
import shareTestRouter from './routes/share-test.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 静态文件
app.use(express.static(path.join(__dirname, '../../frontend')));

// API 路由
app.use('/api/extract', extractRouter);
app.use('/api/progress', progressRouter);
app.use('/api/transcribe', transcribeRouter);
app.use('/api/summarize', summarizeRouter);
app.use('/api/history', historyRouter);
app.use('/api/archive', archiveRouter);
app.use('/api/share', shareRouter);
app.use('/api/share-test', shareTestRouter);
app.use('/share', shareRouter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// 主页
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    success: false,
    error: err.message || '服务器内部错误'
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║  CCTV 央视频音频提取工具               ║
║  服务已启动                               ║
╠══════════════════════════════════════════╣
║  地址: http://localhost:${PORT}         ║
║  环境: ${process.env.NODE_ENV || 'development'}            ║
╚══════════════════════════════════════════╝
  `);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的 Promise 拒绝:', reason);
});
