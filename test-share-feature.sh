#!/bin/bash

# 测试分享功能
echo "🔧 测试分享功能..."
echo ""

# 检查服务器是否运行
echo "1️⃣  检查服务器连接..."
curl -s http://localhost:3000/api/health > /dev/null
if [ $? -eq 0 ]; then
    echo "✅ 服务器已连接"
else
    echo "❌ 服务器未运行，请先启动服务器"
    echo "   运行: npm start"
    exit 1
fi

echo ""
echo "2️⃣  获取现有归档..."
ARCHIVES=$(curl -s http://localhost:3000/api/archive | jq '.data[0].folderName' -r)
if [ ! -z "$ARCHIVES" ] && [ "$ARCHIVES" != "null" ]; then
    echo "✅ 找到归档: $ARCHIVES"
    FOLDER_NAME="$ARCHIVES"
else
    echo "⚠️  未找到现有归档"
    echo "   请先生成一个总结"
    exit 1
fi

echo ""
echo "3️⃣  创建分享链接..."
SHARE_ID=$(curl -s -X POST http://localhost:3000/api/share \
    -H "Content-Type: application/json" \
    -d "{\"folderName\": \"$FOLDER_NAME\", \"title\": \"测试分享\", \"description\": \"这是一个测试分享\"}" \
    | jq '.data.shareId' -r)

if [ ! -z "$SHARE_ID" ] && [ "$SHARE_ID" != "null" ]; then
    echo "✅ 分享链接已创建: $SHARE_ID"
else
    echo "❌ 创建分享链接失败"
    exit 1
fi

echo ""
echo "4️⃣  获取分享数据..."
curl -s http://localhost:3000/api/share/$SHARE_ID | jq '.'

echo ""
echo "5️⃣  分享链接信息:"
echo "   本地: http://localhost:3000/share/$SHARE_ID"
echo "   HTML: http://localhost:3000/share/$SHARE_ID/html"
echo "   API:  http://localhost:3000/api/share/$SHARE_ID"

echo ""
echo "✨ 分享功能测试完成！"
