#!/bin/bash

echo "╔══════════════════════════════════════════╗"
echo "║  快速诊断脚本 - 检查系统状态            ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. 检查 Node.js
echo "🔍 检查 Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✅ Node.js 已安装: $NODE_VERSION${NC}"
else
    echo -e "${RED}❌ Node.js 未安装${NC}"
    echo "   请访问 https://nodejs.org/"
fi

# 2. 检查 npm
echo ""
echo "🔍 检查 npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✅ npm 已安装: $NPM_VERSION${NC}"
else
    echo -e "${RED}❌ npm 未安装${NC}"
fi

# 3. 检查 FFmpeg
echo ""
echo "🔍 检查 FFmpeg..."
if command -v ffmpeg &> /dev/null; then
    FFMPEG_VERSION=$(ffmpeg -version 2>&1 | head -1)
    echo -e "${GREEN}✅ FFmpeg 已安装${NC}"
    echo "   $FFMPEG_VERSION"
else
    echo -e "${RED}❌ FFmpeg 未安装${NC}"
    echo "   macOS: brew install ffmpeg"
    echo "   Ubuntu: sudo apt install ffmpeg"
fi

# 4. 检查 FFprobe
echo ""
echo "🔍 检查 FFprobe..."
if command -v ffprobe &> /dev/null; then
    echo -e "${GREEN}✅ FFprobe 已安装${NC}"
else
    echo -e "${RED}❌ FFprobe 未安装${NC}"
fi

# 5. 检查依赖是否安装
echo ""
echo "🔍 检查项目依赖..."
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✅ node_modules 存在${NC}"
else
    echo -e "${YELLOW}⚠️  node_modules 不存在，运行 npm install${NC}"
fi

# 6. 检查后端启动
echo ""
echo "🔍 测试后端连接..."
if command -v curl &> /dev/null; then
    RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health 2>/dev/null)
    
    if [ "$RESPONSE" = "200" ]; then
        echo -e "${GREEN}✅ 后端运行正常 (HTTP $RESPONSE)${NC}"
        echo "   http://localhost:3000/api/health"
    elif [ "$RESPONSE" = "000" ]; then
        echo -e "${RED}❌ 无法连接到后端 (确保已运行 npm start)${NC}"
    else
        echo -e "${YELLOW}⚠️  后端响应异常 (HTTP $RESPONSE)${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  curl 未安装，跳过连接测试${NC}"
fi

# 7. 检查前端文件
echo ""
echo "🔍 检查前端文件..."
if [ -f "frontend/index.html" ]; then
    echo -e "${GREEN}✅ index.html 存在${NC}"
else
    echo -e "${RED}❌ index.html 不存在${NC}"
fi

if [ -f "frontend/script.js" ]; then
    echo -e "${GREEN}✅ script.js 存在${NC}"
else
    echo -e "${RED}❌ script.js 不存在${NC}"
fi

# 8. 显示启动建议
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 接下来的步骤:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ ! -d "node_modules" ]; then
    echo "1️⃣  安装依赖:"
    echo "   npm install"
    echo ""
fi

echo "2️⃣  启动服务:"
echo "   npm start"
echo ""
echo "3️⃣  打开浏览器:"
echo "   http://localhost:3000"
echo ""
echo "4️⃣  按 F12 打开 Console 查看日志"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
