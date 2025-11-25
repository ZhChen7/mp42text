#!/bin/bash

# CCTV 央视频音频提取工具 - 启动脚本

echo ""
echo "╔════════════════════════════════════════════════════════╗"
echo "║    CCTV 央视频音频提取工具启动脚本                    ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# 检查是否在项目目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误：未在项目根目录运行此脚本"
    echo "💡 请在项目根目录执行: ./start.sh"
    exit 1
fi

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误：未检测到 Node.js"
    echo "💡 请先安装 Node.js: https://nodejs.org/"
    exit 1
fi

# 检查 FFmpeg
if ! command -v ffmpeg &> /dev/null; then
    echo "❌ 错误：未检测到 FFmpeg"
    echo "💡 请先安装 FFmpeg:"
    echo "   macOS: brew install ffmpeg"
    echo "   Ubuntu: sudo apt install ffmpeg"
    exit 1
fi

# 显示版本信息
echo "✓ Node.js: $(node --version)"
echo "✓ npm: $(npm --version)"
echo "✓ FFmpeg: $(ffmpeg -version 2>&1 | head -n 1)"
echo ""

# 检查 node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 检测到未安装依赖，正在安装..."
    echo ""
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败"
        exit 1
    fi
    echo ""
fi

# 启动服务
echo "🚀 正在启动服务..."
echo ""
npm start
