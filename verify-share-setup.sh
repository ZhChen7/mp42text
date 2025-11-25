#!/bin/bash

# 分享功能部署验证脚本
echo "═══════════════════════════════════════════"
echo "🔍 CCTV 央视频工具 - 分享功能验证"
echo "═══════════════════════════════════════════"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 计数器
PASS=0
FAIL=0

# 检查函数
check() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((PASS++))
    else
        echo -e "${RED}✗${NC} $1"
        ((FAIL++))
    fi
}

# 1. 检查文件存在
echo "1️⃣  检查新增文件..."
echo ""

test -f backend/src/routes/share.js
check "后端分享路由 (share.js)"

test -f backend/src/routes/share-test.js
check "测试路由 (share-test.js)"

test -d backend/shares
if [ ! -d backend/shares ]; then
    mkdir -p backend/shares
    echo -e "${YELLOW}⚠️${NC} 创建 backend/shares 目录"
fi
check "分享数据目录"

test -f SHARE_FEATURE.md
check "功能使用指南"

test -f WECHAT_SHARE_IMPLEMENTATION.md
check "技术实现文档"

test -f WECHAT_SHARE_QUICKSTART.md
check "快速开始指南"

echo ""

# 2. 检查代码修改
echo "2️⃣  检查代码集成..."
echo ""

grep -q "shareRouter" backend/src/server.js
check "server.js 已导入分享路由"

grep -q "/api/share" backend/src/server.js
check "server.js 已注册分享 API"

grep -q "shareSummaryBtn" frontend/index.html
check "index.html 已添加分享按钮"

grep -q "handleShareSummary" frontend/script.js
check "script.js 已添加分享函数"

grep -q "uuid" package.json
check "package.json 已添加 uuid 依赖"

echo ""

# 3. 检查依赖
echo "3️⃣  检查依赖安装..."
echo ""

if [ -d "node_modules/uuid" ]; then
    echo -e "${GREEN}✓${NC} uuid 已安装"
    ((PASS++))
else
    echo -e "${YELLOW}⚠️${NC} uuid 未安装，请运行 npm install"
    ((FAIL++))
fi

test -d node_modules/express
check "Express 已安装"

test -d node_modules/cors
check "CORS 已安装"

echo ""

# 4. 检查语法
echo "4️⃣  检查代码语法..."
echo ""

if command -v node &> /dev/null; then
    node -c backend/src/routes/share.js 2>/dev/null
    check "share.js 语法正确"
    
    node -c backend/src/server.js 2>/dev/null
    check "server.js 语法正确"
else
    echo -e "${YELLOW}⚠️${NC} Node.js 未找到，跳过语法检查"
fi

echo ""

# 5. 检查服务器状态
echo "5️⃣  检查服务器状态..."
echo ""

if curl -s http://localhost:3000/api/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} 服务器已运行"
    ((PASS++))
    
    # 测试分享 API
    curl -s http://localhost:3000/api/share-test | grep -q "endpoints"
    check "分享 API 正常响应"
else
    echo -e "${YELLOW}⚠️${NC} 服务器未运行 (这是正常的，如需测试请先启动)"
fi

echo ""

# 6. 统计结果
echo "═══════════════════════════════════════════"
echo "📊 验证结果"
echo "═══════════════════════════════════════════"
echo ""
echo -e "✅ 通过: ${GREEN}${PASS}${NC}"
echo -e "❌ 失败: ${RED}${FAIL}${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}🎉 所有检查通过！${NC}"
    echo ""
    echo "📝 后续步骤:"
    echo "1️⃣  npm install（如果还没装依赖）"
    echo "2️⃣  npm start（启动服务器）"
    echo "3️⃣  http://localhost:3000（打开工具）"
    echo "4️⃣  生成总结后点击 🔗 分享微信"
    echo ""
    exit 0
else
    echo -e "${RED}⚠️  有些检查失败，请查看上面的输出${NC}"
    echo ""
    echo "可能的解决方案:"
    echo "1. 确保所有文件都已创建"
    echo "2. 运行 npm install 安装依赖"
    echo "3. 检查 backend/src/server.js 的路由注册"
    echo ""
    exit 1
fi
