#!/usr/bin/env node

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

console.log(`
╔═══════════════════════════════════════════════════════════╗
║       CCTV 央视频音频提取工具 - 环境检查                 ║
╚═══════════════════════════════════════════════════════════╝
`);

const checks = [];

// 检查 Node.js
try {
    const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
    checks.push({ name: 'Node.js', status: '✓', detail: nodeVersion });
} catch {
    checks.push({ name: 'Node.js', status: '✗', detail: '未安装' });
}

// 检查 npm
try {
    const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    checks.push({ name: 'npm', status: '✓', detail: npmVersion });
} catch {
    checks.push({ name: 'npm', status: '✗', detail: '未安装' });
}

// 检查 FFmpeg
try {
    const ffCmd = process.env.FFMPEG_PATH ? `"${process.env.FFMPEG_PATH}" -version` : 'ffmpeg -version';
    const ffmpegOut = execSync(ffCmd, { encoding: 'utf8' });
    const ffmpegVersion = ffmpegOut.split(/\r?\n/)[0].trim();
    checks.push({ name: 'FFmpeg', status: '✓', detail: ffmpegVersion });
} catch {
    checks.push({ name: 'FFmpeg', status: '✗', detail: '未安装' });
}

// 检查 FFprobe
try {
    const fpCmd = process.env.FFPROBE_PATH ? `"${process.env.FFPROBE_PATH}" -version` : 'ffprobe -version';
    const ffprobeOut = execSync(fpCmd, { encoding: 'utf8' });
    const ffprobeVersion = ffprobeOut.split(/\r?\n/)[0].trim();
    checks.push({ name: 'FFprobe', status: '✓', detail: ffprobeVersion });
} catch {
    checks.push({ name: 'FFprobe', status: '✗', detail: '未安装' });
}

// 检查 package.json
if (fs.existsSync(path.join(__dirname, 'package.json'))) {
    checks.push({ name: 'package.json', status: '✓', detail: '存在' });
} else {
    checks.push({ name: 'package.json', status: '✗', detail: '缺失' });
}

// 检查 node_modules
if (fs.existsSync(path.join(__dirname, 'node_modules'))) {
    checks.push({ name: 'node_modules', status: '✓', detail: '已安装' });
} else {
    checks.push({ name: 'node_modules', status: '✗', detail: '未安装（需运行 npm install）' });
}

// 检查 .env 文件
if (fs.existsSync(path.join(__dirname, '.env'))) {
    checks.push({ name: '.env', status: '✓', detail: '已配置' });
} else {
    checks.push({ name: '.env', status: '⚠', detail: '缺失（将使用默认值）' });
}

// 检查目录结构
const requiredDirs = ['backend/src', 'frontend'];
const missingDirs = requiredDirs.filter(dir => !fs.existsSync(path.join(__dirname, dir)));

if (missingDirs.length === 0) {
    checks.push({ name: '目录结构', status: '✓', detail: '完整' });
} else {
    checks.push({ name: '目录结构', status: '✗', detail: `缺失: ${missingDirs.join(', ')}` });
}

// 打印检查结果
console.log('📋 环境检查结果：\n');
checks.forEach(check => {
    const statusIcon = check.status === '✓' ? '✓' : check.status === '✗' ? '✗' : '⚠';
    const color = check.status === '✓' ? '\x1b[32m' : check.status === '✗' ? '\x1b[31m' : '\x1b[33m';
    const reset = '\x1b[0m';
    
    console.log(`${color}${statusIcon}${reset} ${check.name.padEnd(20)} ${color}${check.detail}${reset}`);
});

// 总结
console.log('\n');
const failed = checks.filter(c => c.status === '✗').length;
const warned = checks.filter(c => c.status === '⚠').length;

if (failed === 0) {
    console.log('✨ 环境检查完成！准备好了吗？\n');
    console.log('📝 后续步骤：\n');
    if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
        console.log('1. 安装依赖: npm install');
    }
    console.log('2. 启动服务: npm start');
    console.log('3. 打开浏览器: http://localhost:3000\n');
} else {
    console.log(`❌ 环境检查失败！发现 ${failed} 个问题\n`);
    console.log('💡 请按照以下步骤修复：\n');
    
    if (checks.find(c => c.name === 'Node.js' && c.status === '✗')) {
        console.log('• 安装 Node.js: https://nodejs.org/');
    }
    if (checks.find(c => c.name === 'FFmpeg' && c.status === '✗')) {
        console.log('• 安装 FFmpeg:');
        console.log('  macOS: brew install ffmpeg');
        console.log('  Ubuntu: sudo apt install ffmpeg');
        console.log('  CentOS: sudo yum install ffmpeg');
    }
    if (checks.find(c => c.name === 'node_modules' && c.status === '✗')) {
        console.log('• 安装依赖: npm install');
    }
}

process.exit(failed > 0 ? 1 : 0);
