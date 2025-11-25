# 🔧 按钮无反应 - 快速诊断指南

## 问题现象
点击"开始提取"按钮没有任何反应。

## 快速排查（3 步）

### 第 1 步：检查后端是否启动
打开浏览器访问：
```
http://localhost:3000/api/health
```

**预期结果：** 看到 `{"status":"ok","timestamp":"..."}`

**如果看不到或报错：**
```bash
cd /Users/zhouchen/Desktop/提取音频
npm start
```

---

### 第 2 步：打开浏览器开发者工具查看错误
按 `F12` 或右键→检查→Console 标签

1. **刷新页面** (Ctrl+R)
2. **在输入框粘贴你的链接**
3. **点击"开始提取"按钮**
4. **查看 Console 中的日志**

**应该看到这样的日志序列：**
```
🔵 handleExtract 被触发
📊 当前模式: audio
▶️  调用 extractAudio()
=== 🎵 extractAudio() 开始 ===
📝 输入的 URL: https://dh5wswx02.v.cntv.cn/...
✅ URL 验证通过
✅ 创建会话: session_...
🌐 发起提取请求到 /api/progress/stream
```

---

### 第 3 步：根据日志判断问题

#### 情况 A：看不到任何日志
**原因：** 按钮事件监听器未绑定
**解决方案：**
```javascript
// 在浏览器 Console 中运行
extractBtn.click();
// 如果仍没反应，说明 initializeEventListeners() 未执行
// 检查浏览器 Console 是否有错误
```

#### 情况 B：日志显示 "❌ URL 验证失败"
**原因：** URL 没有通过验证
**解决方案：** 确认你的链接包含以下任意一个：
- `cctv`
- `央视`
- `cntv`
- `.m3u8`
- `.mp4`

**你的链接：**
```
https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043
```
✅ **包含 `cntv` 和 `.m3u8`，应该通过！**

#### 情况 C：日志显示 "🌐 发起提取请求" 但卡住或报错
**原因：** 后端可能未启动或网络错误
**在 Console 中查看错误：**
```javascript
// 如果看到以下错误
// "Failed to fetch" → 后端未启动
// "Response status 500" → 后端出错
// "Response status 400" → 请求格式错误
```

**解决方案：**
1. 检查后端是否启动 → 访问 `http://localhost:3000/api/health`
2. 查看后端日志，运行 `npm start` 看控制台输出
3. 如果是 CORS 错误，确保后端启用了 CORS（已内置）

---

## 🚀 完整启动流程

### macOS / Linux:
```bash
cd /Users/zhouchen/Desktop/提取音频
npm install          # 第一次运行
npm start            # 启动服务
```

### 然后在浏览器中：
```
http://localhost:3000
```

---

## 📊 完整的日志应该是这样的

```
✅ CCTV 音频提取工具已加载
✅ 已加载 0 条历史记录
🔵 handleExtract 被触发
📊 当前模式: audio
▶️  调用 extractAudio()
=== 🎵 extractAudio() 开始 ===
📝 输入的 URL: https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043
✅ URL 验证通过
✅ 创建会话: session_1732515600000_abc12345
🌐 发起提取请求到 /api/progress/stream
📨 响应状态: 200 OK
📊 进度监听已启动，sessionId: session_1732515600000_abc12345
进度更新: {percent: 5, status: '验证链接中...', ...}
进度更新: {percent: 10, status: '下载视频中...', ...}
```

---

## ⚠️ 常见错误

| 错误 | 原因 | 解决方案 |
|------|------|--------|
| `Failed to fetch` | 后端未启动 | 运行 `npm start` |
| `Response status 400` | URL 或参数格式错误 | 检查 URL 是否正确 |
| `Response status 500` | 后端处理出错 | 查看后端日志 |
| `无法读取视频信息` | URL 已过期或无效 | 重新获取直链 |
| `没有音频流` | 视频不含音频 | 检查视频源 |

---

## 🔍 高级诊断

### 在 Console 中检查全局变量

```javascript
// 检查 DOM 元素是否正确加载
console.log('extractBtn:', extractBtn);
console.log('urlInput:', urlInput);

// 检查事件监听是否绑定
console.log('isProcessing:', isProcessing);

// 手动触发提取
handleExtract();
```

### 查看网络请求

打开 Developer Tools → **Network** 标签：
1. 点击"开始提取"
2. 观察是否有发往 `/api/progress/stream` 的 POST 请求
3. 查看请求体和响应内容

---

## 📞 获取更多帮助

如果问题依然存在，请提供：
1. **浏览器控制台的完整日志** (F12)
2. **后端启动时的日志** (运行 `npm start`)
3. **Network 标签中 `/api/progress/stream` 请求的详情**

---

## ✅ 验证解决方案

1. ✓ 后端启动成功（访问 `/api/health` 返回 200）
2. ✓ 前端页面加载正常（浏览器能看到界面）
3. ✓ 浏览器 Console 中看到初始化日志
4. ✓ 输入链接后点击按钮有日志输出
5. ✓ 能看到进度条更新

---

**更新于：** 2025-11-25
**文件位置：** `/Users/zhouchen/Desktop/提取音频/DEBUG_GUIDE.md`
