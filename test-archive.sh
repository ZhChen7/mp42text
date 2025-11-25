#!/bin/bash

# 测试归档功能的脚本

echo "==================================="
echo "   CCTV 音频提取工具 - 归档功能测试"
echo "==================================="
echo ""

BASE_URL="http://localhost:3000/api/archive"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. 获取初始统计
echo -e "${BLUE}1. 获取初始统计信息${NC}"
curl -s "$BASE_URL/stats" | python3 -m json.tool
echo ""

# 2. 获取归档列表
echo -e "${BLUE}2. 获取当前归档列表${NC}"
curl -s "$BASE_URL" | python3 -m json.tool
echo ""

# 3. 创建新的归档
echo -e "${BLUE}3. 创建新的归档${NC}"
ARCHIVE_RESPONSE=$(curl -s -X POST "$BASE_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "中国是一个古老而伟大的文明古国。在过去的几千年里，中国经历了许多朝代更替和文化发展。儒家思想、道家哲学和佛教信仰深深地影响了中国社会。现代中国正在快速发展，成为世界舞台上的重要角色。改革开放以来，中国取得了巨大的经济成就。",
    "summary": {
      "success": true,
      "summary": "中国是一个古老的文明古国，经历了多个历史时期，儒家道家等思想影响深远。现代中国在改革开放后实现快速发展。",
      "coreArguments": [
        "中国拥有悠久的历史文明传统",
        "儒家道家等思想对社会有深远影响",
        "改革开放带来中国的快速发展"
      ],
      "solutions": [
        "继续推进改革开放政策",
        "传承优秀传统文化",
        "促进国际文化交流"
      ],
      "keyPoints": [
        "古老文明",
        "思想体系",
        "现代发展",
        "文化自信",
        "国际地位"
      ],
      "wordCount": 120,
      "source": "deepseek"
    },
    "metadata": {
      "url": "https://example.com/cctv-news",
      "source": "transcribe"
    }
  }')

echo "$ARCHIVE_RESPONSE" | python3 -m json.tool
echo ""

# 提取 folderName
FOLDER_NAME=$(echo "$ARCHIVE_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['folderName'])" 2>/dev/null)

if [ ! -z "$FOLDER_NAME" ]; then
  echo -e "${GREEN}✓ 归档已创建: $FOLDER_NAME${NC}"
  echo ""

  # 4. 查看具体归档内容
  echo -e "${BLUE}4. 获取归档详细内容${NC}"
  curl -s "$BASE_URL/$FOLDER_NAME" | python3 -m json.tool
  echo ""

  # 5. 再获取一次统计
  echo -e "${BLUE}5. 更新后的统计信息${NC}"
  curl -s "$BASE_URL/stats" | python3 -m json.tool
  echo ""

  # 6. 导出为 Markdown
  echo -e "${BLUE}6. 导出归档为 Markdown${NC}"
  MARKDOWN=$(curl -s "$BASE_URL/$FOLDER_NAME/export?format=text")
  echo "$MARKDOWN"
  echo ""

  # 7. 删除测试归档
  echo -e "${YELLOW}7. 删除测试归档 (y/n)?${NC}"
  read -r response
  if [ "$response" = "y" ]; then
    DELETE_RESPONSE=$(curl -s -X DELETE "$BASE_URL/$FOLDER_NAME")
    echo "$DELETE_RESPONSE" | python3 -m json.tool
    echo ""

    # 8. 最终统计
    echo -e "${BLUE}8. 删除后的统计信息${NC}"
    curl -s "$BASE_URL/stats" | python3 -m json.tool
  fi
else
  echo -e "${RED}✗ 创建归档失败${NC}"
fi

echo ""
echo -e "${GREEN}=== 测试完成 ===${NC}"
