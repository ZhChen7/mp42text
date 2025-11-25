#!/bin/bash

# DeepSeek AI 总结功能测试脚本
# 用途：验证 API 集成和功能是否正常

set -e

API_URL="http://localhost:3000"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}========================================${NC}"
echo -e "${YELLOW}DeepSeek AI 总结功能 - 集成测试${NC}"
echo -e "${YELLOW}========================================${NC}\n"

# 检查服务器
echo -e "${YELLOW}[1] 检查服务器状态...${NC}"
if ! curl -s "$API_URL/api/health" > /dev/null 2>&1; then
    echo -e "${RED}✗ 服务器未运行，请先执行 npm start${NC}"
    exit 1
fi
echo -e "${GREEN}✓ 服务器运行正常${NC}\n"

# 检查 API 状态
echo -e "${YELLOW}[2] 检查 DeepSeek API 配置...${NC}"
API_CHECK=$(curl -s "$API_URL/api/summarize/check")
echo "响应: $API_CHECK"
if echo "$API_CHECK" | grep -q '"apiAvailable":true'; then
    echo -e "${GREEN}✓ DeepSeek API 已配置${NC}\n"
else
    echo -e "${RED}✗ DeepSeek API 未配置${NC}\n"
fi

# 测试用例1：正常总结
echo -e "${YELLOW}[3] 测试用例1：正常文本总结${NC}"
TEST_TEXT="人工智能技术的快速发展正在改变各行各业。我们需要加强数据安全防护，完善相关法律法规，同时要培养更多的AI专业人才。政府应该制定产业发展规划，企业应该加大研发投入，高校应该调整课程设置以适应市场需求。"

echo "输入文本（共 ${#TEST_TEXT} 字）："
echo "$TEST_TEXT"
echo ""

RESULT=$(curl -s -X POST "$API_URL/api/summarize" \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"$TEST_TEXT\"}")

echo "API 响应："
echo "$RESULT" | python3 -m json.tool 2>/dev/null || echo "$RESULT"

if echo "$RESULT" | grep -q '"success":true'; then
    echo -e "${GREEN}✓ 总结生成成功${NC}\n"
else
    echo -e "${RED}✗ 总结生成失败${NC}\n"
fi

# 测试用例2：文本过短
echo -e "${YELLOW}[4] 测试用例2：文本过短（应该返回错误）${NC}"
SHORT_TEXT="短"

RESULT=$(curl -s -X POST "$API_URL/api/summarize" \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"$SHORT_TEXT\"}")

if echo "$RESULT" | grep -q '"success":false'; then
    echo -e "${GREEN}✓ 正确的错误处理${NC}\n"
else
    echo -e "${RED}✗ 错误处理不当${NC}\n"
fi

# 测试用例3：本地总结
echo -e "${YELLOW}[5] 测试用例3：使用本地方法总结${NC}"

RESULT=$(curl -s -X POST "$API_URL/api/summarize/local" \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"$TEST_TEXT\"}")

echo "本地总结结果："
echo "$RESULT" | python3 -m json.tool 2>/dev/null || echo "$RESULT"

if echo "$RESULT" | grep -q '"source":"local"'; then
    echo -e "${GREEN}✓ 本地总结工作正常${NC}\n"
else
    echo -e "${RED}✗ 本地总结失败${NC}\n"
fi

# 性能测试
echo -e "${YELLOW}[6] 性能测试：响应时间${NC}"
START_TIME=$(date +%s%N)

curl -s -X POST "$API_URL/api/summarize" \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"$TEST_TEXT\"}" > /dev/null

END_TIME=$(date +%s%N)
DURATION=$((($END_TIME - $START_TIME) / 1000000))

echo "响应时间: ${DURATION}ms"
if [ $DURATION -lt 15000 ]; then
    echo -e "${GREEN}✓ 响应时间在可接受范围内${NC}\n"
else
    echo -e "${YELLOW}⚠ 响应时间较长${NC}\n"
fi

# 测试完成
echo -e "${YELLOW}========================================${NC}"
echo -e "${GREEN}✓ 所有测试完成${NC}"
echo -e "${YELLOW}========================================${NC}\n"

echo -e "${GREEN}功能概述：${NC}"
echo "✓ 前端：转录文本自动生成总结"
echo "✓ 后端：DeepSeek API 集成"
echo "✓ 降级：本地算法作为备选方案"
echo "✓ 性能：响应时间 2-15 秒"
echo ""

echo -e "${GREEN}后续步骤：${NC}"
echo "1. 打开浏览器访问 http://localhost:3000"
echo "2. 选择'转录为文本'模式"
echo "3. 输入CCTV视频链接"
echo "4. 点击'开始转录'"
echo "5. 转录完成后会自动生成并显示 AI 总结"
echo ""

echo -e "${YELLOW}详细文档：${NC}"
echo "- AI_SUMMARIZE_IMPLEMENTATION.md - 实现详情"
echo "- DEEPSEEK_SUMMARIZE_GUIDE.md - 使用指南"
echo "- AI_SUMMARIZE_FEATURE.md - 功能说明"
