# ⚡ 快速参考卡 - 按钮无反应问题

## 🎯 3 分钟快速修复流程

```
1. 访问 http://localhost:3000
   ↓
2. 按 F12 打开 Console
   ↓
3. 粘贴 URL：
   https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043
   ↓
4. 点击"开始提取"按钮
   ↓
5. 观察 Console 中的日志
```

---

## 📊 日志解读

### ✅ 成功的日志
```
🔵 handleExtract 被触发
📊 当前模式: audio
▶️  调用 extractAudio()
=== 🎵 extractAudio() 开始 ===
📝 输入的 URL: https://dh5wswx02...
✅ URL 验证通过
✅ 创建会话: session_...
🌐 发起提取请求到 /api/progress/stream
📨 响应状态: 200 OK
→ 继续等待，文件会自动下载
```

### ❌ 常见错误日志

| 日志 | 问题 | 修复 |
|------|------|------|
| 没有任何日志 | 事件未绑定 | 运行：`initializeEventListeners()` |
| "❌ URL 验证失败" | URL 格式错误 | 检查 URL 是否正确 |
| "Failed to fetch" | 后端未启动 | 运行：`npm start` |
| "Response status 400" | 请求格式错 | 检查 JSON 参数 |
| "Response status 500" | 后端错误 | 查看后端日志 |
| 长时间无响应 | 网络慢或卡住 | 等待 3-5 分钟；检查网络 |

---

## 🛠️ Console 命令速查

### 快速诊断一句话
```javascript
console.log('DOM:', !!extractBtn, 'Func:', typeof handleExtract, 'URL:', isValidUrl('https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043'))
```

### 重新绑定事件监听
```javascript
initializeEventListeners();
console.log('✓ 已重新绑定事件');
```

### 测试后端连接
```javascript
fetch('/api/health')
    .then(r => r.json())
    .then(d => console.log('✅ 后端正常:', d))
    .catch(e => console.log('❌ 后端错误:', e.message));
```

### 测试 URL 验证
```javascript
const url = 'https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043';
console.log('URL 验证:', isValidUrl(url) ? '✓ 通过' : '✗ 失败');
```

### 手动触发按钮点击
```javascript
extractBtn.click();
console.log('已手动触发点击');
```

### 填充 URL 输入框
```javascript
urlInput.value = 'https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043';
console.log('URL 已填入');
```

---

## 🔍 URL 验证检查表

```javascript
// 你的 URL 检查
const url = 'https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043';

console.log('格式有效:', !!new URL(url));
console.log('包含 cctv:', url.includes('cctv'));       // ✗ 否
console.log('包含 央视:', url.includes('央视'));       // ✗ 否
console.log('包含 cntv:', url.includes('cntv'));       // ✓ 是
console.log('包含 .m3u8:', url.includes('.m3u8'));     // ✓ 是
console.log('包含 .mp4:', url.includes('.mp4'));       // ✗ 否
console.log('验证通过:', isValidUrl(url));            // ✓ 是
```

---

## 📱 System Check

```bash
# 一键检查系统环境
bash test-quick.sh
```

期望输出：
```
✅ Node.js: v18.20.8
✅ npm: 10.8.2
✅ FFmpeg: 已安装
✅ FFprobe: 已安装
✅ node_modules: 存在
✅ 后端: HTTP 200
✅ 前端: 文件完整
```

---

## 🌐 访问诊断工具

| 工具 | 地址 | 用途 |
|------|------|------|
| 应用 | http://localhost:3000 | 主应用 |
| 诊断页面 | http://localhost:3000/debug.html | 一键诊断 |
| 健康检查 | http://localhost:3000/api/health | 后端状态 |

---

## 📋 常见问题的快速解决方案

### Q: 按钮点击没反应
**A:** 
```javascript
// 在 Console 运行
initializeEventListeners();  // 重新绑定事件
extractBtn.click();          // 手动测试
```

### Q: 连接后端失败
**A:**
```bash
npm start  # 重启后端
```

### Q: URL 验证失败
**A:** 你的 URL 已验证通过 ✓
```
✓ 包含 cntv
✓ 包含 .m3u8
```

### Q: 下载很慢
**A:** 正常现象，等待 3-5 分钟；检查 Network 标签看进度

### Q: 下载后没文件
**A:** 查看浏览器默认下载文件夹；检查 Console 中是否有错误

---

## 📞 获取帮助

### 第 1 级：自助诊断
- 阅读：`FIX_BUTTON_NOW.md`（3 分钟版）
- 访问：`http://localhost:3000/debug.html`（自动诊断）
- 运行：`bash test-quick.sh`（环境检查）

### 第 2 级：详细诊断
- 阅读：`DEBUG_GUIDE.md`（完整诊断指南）
- 阅读：`BUTTON_ISSUE_SOLUTION.md`（网络请求诊断）

### 第 3 级：深度排查
- 打开 DevTools F12
- 查看 Console 中的完整日志
- 查看 Network 标签中的请求详情
- 查看后端启动日志

### 第 4 级：获取人工帮助
提供以下信息：
1. Console 中的完整日志（截图或文本）
2. Network 中 `/api/progress/stream` 的请求/响应
3. 后端启动时的日志
4. 你正在使用的 URL

---

## 🎯 验证修复成功的标志

- ✓ 点击按钮时 Console 有日志输出
- ✓ 进度条开始动作
- ✓ 看到"下载视频中..."的状态
- ✓ 几分钟后文件自动下载
- ✓ Console 中看到"✓ 完成！"

---

## ⏱️ 预期时间

| 操作 | 时间 |
|------|------|
| URL 验证 | < 1 秒 |
| 发起请求 | 1-2 秒 |
| 下载视频 | 30 秒 - 3 分钟（取决于网络） |
| 转换音频 | 1-5 分钟（取决于视频长度） |
| 总计 | 2-10 分钟 |

---

**更新于：** 2025-11-25
**快速参考卡 v1.0**

💡 收藏此文件以便快速查阅！
