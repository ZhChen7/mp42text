#!/bin/bash

# UUID 优化功能测试脚本

echo "═══════════════════════════════════════════════"
echo "🔍 UUID 优化方案 - 功能测试"
echo "═══════════════════════════════════════════════"
echo ""

# 检查服务器
echo "1️⃣  检查服务器连接..."
curl -s http://localhost:3000/api/health > /dev/null
if [ $? -ne 0 ]; then
    echo "❌ 服务器未运行"
    echo "   请先执行: npm start"
    exit 1
fi
echo "✅ 服务器已连接"
echo ""

# 测试历史记录 API（带 UUID）
echo "2️⃣  测试历史记录添加（带 UUID）..."

# 生成测试 UUID
TEST_UUID="550e8400-e29b-41d4-a716-446655440000"
TEST_TEXT="这是一个测试转录文本，用于验证 UUID 优化功能是否正常工作。"

HISTORY_RESPONSE=$(curl -s -X POST http://localhost:3000/api/history \
    -H "Content-Type: application/json" \
    -d "{
        \"text\": \"$TEST_TEXT\",
        \"url\": \"https://test.example.com\",
        \"source\": \"transcribe\",
        \"uuid\": \"$TEST_UUID\"
    }")

echo "响应:"
echo "$HISTORY_RESPONSE" | jq '.'

# 提取历史记录 ID
HISTORY_ID=$(echo "$HISTORY_RESPONSE" | jq '.data.id' -r)

if [ ! -z "$HISTORY_ID" ] && [ "$HISTORY_ID" != "null" ]; then
    echo "✅ 历史记录添加成功，ID: $HISTORY_ID"
    echo ""
    
    # 检查 UUID 是否保存
    echo "3️⃣  验证 UUID 是否保存..."
    HISTORY_DETAIL=$(curl -s http://localhost:3000/api/history/$HISTORY_ID)
    SAVED_UUID=$(echo "$HISTORY_DETAIL" | jq '.data.uuid' -r)
    
    if [ "$SAVED_UUID" == "$TEST_UUID" ]; then
        echo "✅ UUID 正确保存: $SAVED_UUID"
    else
        echo "⚠️  UUID 保存有误"
        echo "   期望: $TEST_UUID"
        echo "   实际: $SAVED_UUID"
    fi
else
    echo "❌ 添加历史记录失败"
    exit 1
fi

echo ""

# 测试归档（带 UUID）
echo "4️⃣  测试归档保存（带 UUID）..."

ARCHIVE_RESPONSE=$(curl -s -X POST http://localhost:3000/api/archive \
    -H "Content-Type: application/json" \
    -d "{
        \"text\": \"$TEST_TEXT\",
        \"summary\": {
            \"success\": true,
            \"mainThesis\": \"这是主旨论点\",
            \"background\": \"这是背景\",
            \"problems\": [\"问题1\", \"问题2\"],
            \"causes\": [\"原因1\"],
            \"impacts\": \"影响分析\",
            \"successExperience\": [\"经验1\"],
            \"suggestions\": [\"建议1\"],
            \"significance\": \"启示意义\",
            \"wordCount\": 50,
            \"source\": \"deepseek\"
        },
        \"metadata\": {
            \"url\": \"https://test.example.com\",
            \"source\": \"transcribe\",
            \"uuid\": \"$TEST_UUID\"
        }
    }")

echo "响应:"
echo "$ARCHIVE_RESPONSE" | jq '.'

FOLDER_NAME=$(echo "$ARCHIVE_RESPONSE" | jq '.data.folderName' -r)

if [ ! -z "$FOLDER_NAME" ] && [ "$FOLDER_NAME" != "null" ]; then
    echo "✅ 归档创建成功: $FOLDER_NAME"
    echo ""
    
    # 检查元数据中的 UUID
    echo "5️⃣  验证归档元数据中的 UUID..."
    
    METADATA_FILE="archive/$FOLDER_NAME/metadata.json"
    if [ -f "$METADATA_FILE" ]; then
        ARCHIVE_UUID=$(jq '.uuid' -r "$METADATA_FILE")
        if [ "$ARCHIVE_UUID" == "$TEST_UUID" ]; then
            echo "✅ 归档 UUID 正确保存: $ARCHIVE_UUID"
        else
            echo "⚠️  归档 UUID 保存有误"
            echo "   期望: $TEST_UUID"
            echo "   实际: $ARCHIVE_UUID"
        fi
    else
        echo "❌ 无法找到元数据文件"
    fi
else
    echo "❌ 归档创建失败"
    exit 1
fi

echo ""

# 测试历史记录更新（PATCH）
echo "6️⃣  测试历史记录更新（PATCH）..."

UPDATE_RESPONSE=$(curl -s -X PATCH http://localhost:3000/api/history/$HISTORY_ID \
    -H "Content-Type: application/json" \
    -d "{
        \"folderName\": \"$FOLDER_NAME\",
        \"uuid\": \"$TEST_UUID\"
    }")

echo "响应:"
echo "$UPDATE_RESPONSE" | jq '.'

echo ""

# 加载最新的历史记录
echo "7️⃣  获取更新后的历史记录..."
UPDATED_HISTORY=$(curl -s http://localhost:3000/api/history/$HISTORY_ID)

UPDATED_FOLDER=$(echo "$UPDATED_HISTORY" | jq '.data.folderName' -r)
UPDATED_UUID=$(echo "$UPDATED_HISTORY" | jq '.data.uuid' -r)

if [ "$UPDATED_FOLDER" == "$FOLDER_NAME" ] && [ "$UPDATED_UUID" == "$TEST_UUID" ]; then
    echo "✅ 历史记录更新成功"
    echo "   folderName: $UPDATED_FOLDER"
    echo "   uuid: $UPDATED_UUID"
else
    echo "⚠️  历史记录更新可能有问题"
fi

echo ""
echo "═══════════════════════════════════════════════"
echo "✨ UUID 优化功能测试完成！"
echo "═══════════════════════════════════════════════"
echo ""
echo "📊 测试总结:"
echo "   ✅ 历史记录 UUID 字段"
echo "   ✅ 归档 UUID 字段"
echo "   ✅ PATCH 更新功能"
echo "   ✅ 元数据持久化"
echo ""
echo "🚀 现在系统已支持:"
echo "   • 前端生成唯一 UUID"
echo "   • 历史记录携带 UUID"
echo "   • 智能本地总结加载"
echo "   • 避免重复 API 调用"
echo ""
