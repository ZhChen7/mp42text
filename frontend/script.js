// DOM 元素 - 延迟初始化
let urlInput, modeSelect, formatSelect, modelSelect, audioFormatGroup, whisperStatusGroup;
let whisperStatus, extractBtn, pasteBtn, errorMessage, successMessage, progressContainer;
let progressStatus, progressPercent, progressFill, progressDetail, textResultContainer;
let textContent, searchInput, copyBtn, downloadTxtBtn, charCount, searchCount, historyBtn;
let historyPanel, historyOverlay, closeHistoryBtn, clearHistoryBtn, historyList, historyCount;
let summaryContainer, summaryText, coreArgumentsList, solutionsList, keyPointsList;
let regenerateSummaryBtn, copySummaryBtn, collapseSummaryBtn, snapshotSummaryBtn, exportPdfBtn;


/**
 * 格式化结构化的对策建议
 */
/**
 * 优化 Markdown 内容渲染 - 处理特殊格式
 */
function optimizeMarkdownContent(text) {
    if (!text) return text;
    // 修复 **label**: content 格式 - 保留两个冒号分离的样式
    text = text.replace(/\*\*([^*]+)\*\*:\s*/g, '<strong>$1</strong>: ');
    // 修复 【问题】 格式的小标题
    text = text.replace(/【([^】]+)】/g, '<span style="color: #f39c12; font-weight: 600;">【$1】</span>');
    return text;
}

function formatStructuredSuggestion(suggestion) {
    const lines = [];
    lines.push('<div style="font-size: 14px; line-height: 1.8; color: #34495e;">');
    
    // 支持对象和字符串两种格式
    if (typeof suggestion === 'object' && suggestion !== null) {
        // 对象格式处理
        if (suggestion.政策目的) {
            lines.push('<p style="margin: 4px 0; color: #555;"><strong>政策目的：</strong><span style="margin-left: 8px;">' + escapeHtml(suggestion.政策目的) + '</span></p>');
        }
        
        if (suggestion.重点措施 && Array.isArray(suggestion.重点措施)) {
            lines.push('<p style="margin: 8px 0 4px 0; color: #555;"><strong>重点措施：</strong></p>');
            lines.push('<ul style="margin: 4px 0; padding-left: 24px; list-style: disc;">');
            suggestion.重点措施.forEach(measure => {
                if (measure && typeof measure === 'string') {
                    lines.push('<li style="margin: 4px 0; color: #555; padding-left: 6px;">' + escapeHtml(measure) + '</li>');
                }
            });
            lines.push('</ul>');
        } else if (suggestion.重点措施 && typeof suggestion.重点措施 === 'string') {
            lines.push('<p style="margin: 4px 0; color: #555;"><strong>重点措施：</strong><span style="margin-left: 8px;">' + escapeHtml(suggestion.重点措施) + '</span></p>');
        }
        
        if (suggestion.推进方式) {
            lines.push('<p style="margin: 4px 0; color: #555;"><strong>推进方式：</strong><span style="margin-left: 8px;">' + escapeHtml(suggestion.推进方式) + '</span></p>');
        }
        
        if (suggestion.预期效果) {
            lines.push('<p style="margin: 4px 0; color: #555;"><strong>预期效果：</strong><span style="margin-left: 8px;">' + escapeHtml(suggestion.预期效果) + '</span></p>');
        }
    } else {
        // 字符串格式处理（向后兼容）
        const suggestionStr = typeof suggestion === "string" ? suggestion : JSON.stringify(suggestion);
        const parts = suggestionStr.split('\n').filter(p => p.trim());
        
        parts.forEach((part, idx) => {
            const trimmedPart = part.trim();
            if (trimmedPart.startsWith('【建议')) {
                // 建议标题
                lines.push('<p style="font-weight: bold; color: #2c3e50; margin: 0 0 8px 0;">' + escapeHtml(trimmedPart) + '</p>');
            } else if (trimmedPart.startsWith('政策目的')) {
                const content = trimmedPart.replace('政策目的：', '').replace('政策目的：', '').trim();
                if (content) {
                    lines.push('<p style="margin: 4px 0; color: #555;"><strong>政策目的：</strong><span style="margin-left: 8px;">' + escapeHtml(content) + '</span></p>');
                }
            } else if (trimmedPart.startsWith('重点措施')) {
                const content = trimmedPart.replace('重点措施：', '').trim();
                if (content) {
                    lines.push('<p style="margin: 4px 0; color: #555;"><strong>重点措施：</strong><span style="margin-left: 8px;">' + escapeHtml(content) + '</span></p>');
                }
            } else if (trimmedPart.startsWith('推进方式')) {
                const content = trimmedPart.replace('推进方式：', '').trim();
                if (content) {
                    lines.push('<p style="margin: 4px 0; color: #555;"><strong>推进方式：</strong><span style="margin-left: 8px;">' + escapeHtml(content) + '</span></p>');
                }
            } else if (trimmedPart.startsWith('预期效果')) {
                const content = trimmedPart.replace('预期效果：', '').trim();
                if (content) {
                    lines.push('<p style="margin: 4px 0; color: #555;"><strong>预期效果：</strong><span style="margin-left: 8px;">' + escapeHtml(content) + '</span></p>');
                }
            }
        });
    }
    
    lines.push('</div>');
    return lines.join('');
}

function initializeDOM() {
  urlInput = document.getElementById('urlInput');
  modeSelect = document.getElementById('modeSelect');
  formatSelect = document.getElementById('formatSelect');
  modelSelect = document.getElementById('modelSelect');
  audioFormatGroup = document.getElementById('audioFormatGroup');
  whisperStatusGroup = document.getElementById('whisperStatusGroup');
  whisperStatus = document.getElementById('whisperStatus');
  extractBtn = document.getElementById('extractBtn');
  pasteBtn = document.getElementById('pasteBtn');
  errorMessage = document.getElementById('errorMessage');
  successMessage = document.getElementById('successMessage');
  progressContainer = document.getElementById('progressContainer');
  progressStatus = document.getElementById('progressStatus');
  progressPercent = document.getElementById('progressPercent');
  progressFill = document.getElementById('progressFill');
  progressDetail = document.getElementById('progressDetail');
  textResultContainer = document.getElementById('textResultContainer');
  textContent = document.getElementById('textContent');
  searchInput = document.getElementById('searchInput');
  copyBtn = document.getElementById('copyBtn');
  downloadTxtBtn = document.getElementById('downloadTxtBtn');
  charCount = document.getElementById('charCount');
  searchCount = document.getElementById('searchCount');
  historyBtn = document.getElementById('historyBtn');
  historyPanel = document.getElementById('historyPanel');
  historyOverlay = document.getElementById('historyOverlay');
  closeHistoryBtn = document.getElementById('closeHistoryBtn');
  clearHistoryBtn = document.getElementById('clearHistoryBtn');
  historyList = document.getElementById('historyList');
  historyCount = document.getElementById('historyCount');
  summaryContainer = document.getElementById('summaryContainer');
  summaryText = document.getElementById('summaryText');
  coreArgumentsList = document.getElementById('coreArgumentsList');
  solutionsList = document.getElementById('solutionsList');
  keyPointsList = document.getElementById('keyPointsList');
  regenerateSummaryBtn = document.getElementById('regenerateSummaryBtn');
  copySummaryBtn = document.getElementById('copySummaryBtn');
  collapseSummaryBtn = document.getElementById('collapseSummaryBtn');
  snapshotSummaryBtn = document.getElementById('snapshotSummaryBtn');
  exportPdfBtn = document.getElementById('exportPdfBtn');
}

// 状态
let isProcessing = false;
let whisperAvailable = false;
let currentTextContent = '';
let history = [];
let currentSummary = null;
let currentSessionUUID = null; // 当前会话的 UUID

// 初始化事件监听（移到 DOMContentLoaded 中）
function initializeEventListeners() {
  extractBtn.addEventListener('click', handleExtract);
  pasteBtn.addEventListener('click', pasteFromClipboard);
  modeSelect.addEventListener('change', handleModeChange);
  searchInput.addEventListener('input', handleSearch);
  copyBtn.addEventListener('click', handleCopyAll);
  downloadTxtBtn.addEventListener('click', handleDownloadTxt);
  historyBtn.addEventListener('click', openHistory);
  closeHistoryBtn.addEventListener('click', closeHistory);
  historyOverlay.addEventListener('click', closeHistory);
  clearHistoryBtn.addEventListener('click', handleClearHistory);
  regenerateSummaryBtn.addEventListener('click', handleRegenerateSummary);
  copySummaryBtn.addEventListener('click', handleCopySummary);
  collapseSummaryBtn.addEventListener('click', handleToggleSummary);
  if (snapshotSummaryBtn) snapshotSummaryBtn.addEventListener('click', handleSaveSnapshot);
  if (exportPdfBtn) exportPdfBtn.addEventListener('click', handleExportPDF);
}

function handleModeChange() {
  const mode = modeSelect.value;
  
  if (mode === 'audio') {
    audioFormatGroup.classList.remove('hidden');
    whisperStatusGroup.classList.add('hidden');
    extractBtn.innerHTML = '<span class="btn-icon">⬇️</span><span>开始提取</span>';
  } else if (mode === 'text') {
    audioFormatGroup.classList.add('hidden');
    whisperStatusGroup.classList.remove('hidden');
    extractBtn.innerHTML = '<span class="btn-icon">🎤</span><span>开始转录</span>';
    checkWhisperStatus();
  }
}

async function checkWhisperStatus() {
  try {
    whisperStatus.innerHTML = '🔍 检查 Whisper...';
    
    const response = await fetch('/api/transcribe/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    const result = await response.json();

    if (result.installed) {
      whisperAvailable = true;
      whisperStatus.innerHTML = '✅ Whisper 已就绪，可以开始转录';
      whisperStatus.classList.add('success');
      whisperStatus.classList.remove('error');
    } else {
      whisperAvailable = false;
      whisperStatus.innerHTML = `⚠️ ${result.message}<br><code style="font-size: 0.8rem;">pip install openai-whisper</code>`;
      whisperStatus.classList.add('error');
      whisperStatus.classList.remove('success');
    }
  } catch (error) {
    whisperAvailable = false;
    whisperStatus.innerHTML = `❌ 无法检查 Whisper: ${error.message}`;
    whisperStatus.classList.add('error');
  }
}

function handleExtract() {
  console.log('🔵 handleExtract 被触发');
  const mode = modeSelect.value;
  console.log('📊 当前模式:', mode);
  if (mode === 'audio') {
    console.log('▶️  调用 extractAudio()');
    extractAudio();
  } else if (mode === 'text') {
    console.log('▶️  调用 transcribeAudio()');
    transcribeAudio();
  }
}

function generateSessionId() {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 生成 UUID（用于标识转录内容）
 */
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

async function pasteFromClipboard() {
    try {
        const text = await navigator.clipboard.readText();
        urlInput.value = text;
        urlInput.focus();
        showMessage('✓ 已从剪贴板粘贴', 'success');
    } catch (error) {
        showMessage('无法访问剪贴板，请手动粘贴', 'error');
    }
}

function updateProgress(percent, status, detail) {
    progressPercent.textContent = percent + '%';
    progressFill.style.width = percent + '%';
    if (status) progressStatus.textContent = status;
    if (detail) progressDetail.textContent = detail;
}

function listenProgress(sessionId, endpoint = '/api/progress/progress') {
  return new Promise((resolve, reject) => {
    const eventSource = new EventSource(`${endpoint}/${sessionId}`);
    let maxWaitTime = 1800000;
    let timeoutHandle;
    let lastUpdateTime = Date.now();
    let stallTimeout = 0;

    const cleanup = () => {
      eventSource.close();
      clearTimeout(timeoutHandle);
      clearTimeout(stallTimeout);
    };

    timeoutHandle = setTimeout(() => {
      cleanup();
      console.log('进度监听超时（30分钟）');
      reject(new Error('处理超时'));
    }, maxWaitTime);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('进度更新:', data);
        lastUpdateTime = Date.now();

        if (data.status === 'connected') {
          console.log('已连接到进度服务');
          return;
        }

        updateProgress(data.percent, data.status, data.detail);

        if (data.completed) {
          cleanup();
          if (data.error) {
            reject(new Error(data.error));
          } else {
            resolve();
          }
        }
      } catch (error) {
        console.error('解析进度数据失败:', error);
      }
    };

    const checkStall = () => {
      const now = Date.now();
      if (now - lastUpdateTime > 30000) {
        console.warn('进度更新停滞超过30秒，但继续等待...');
      }
      stallTimeout = setTimeout(checkStall, 10000);
    };
    stallTimeout = setTimeout(checkStall, 10000);

    eventSource.onerror = (error) => {
      console.error('SSE 连接错误:', error);
      cleanup();
      reject(new Error('进度监听连接断开'));
    };
  });
}

async function extractAudio() {
    console.log('=== 🎵 extractAudio() 开始 ===');
    const url = urlInput.value.trim();
    console.log('📝 输入的 URL:', url);

    if (!url) {
        console.warn('❌ URL 为空');
        showMessage('请输入视频链接', 'error');
        return;
    }

    if (!isValidUrl(url)) {
        console.warn('❌ URL 验证失败:', url);
        showMessage('请输入有效的 CCTV 视频链接', 'error');
        return;
    }

    console.log('✅ URL 验证通过');

    if (isProcessing) {
        console.warn('⚠️  已在处理中，忽略此请求');
        return;
    }

    isProcessing = true;
    extractBtn.disabled = true;
    pasteBtn.disabled = true;
    errorMessage.classList.add('hidden');
    successMessage.classList.add('hidden');
    progressContainer.classList.remove('hidden');

    const sessionId = generateSessionId();
    console.log('✅ 创建会话:', sessionId);

    try {
        const format = formatSelect.value;
        console.log('📊 选择格式:', format);
        updateProgress(0, '准备中...', '正在初始化提取任务');

        const progressPromise = listenProgress(sessionId);

        console.log('🌐 发起提取请求到 /api/progress/stream');
        const response = await fetch('/api/progress/stream', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                url, 
                format,
                sessionId
            })
        });

        console.log('📨 响应状态:', response.status, response.statusText);

        if (!response.ok) {
            const error = await response.json();
            console.error('❌ 服务器错误:', error);
            throw new Error(error.error || '提取失败');
        }

        await progressPromise;

        const blob = await response.blob();
        const filename = getFilenameFromResponse(response);
        
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = filename || `audio_${Date.now()}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(downloadUrl);
        a.remove();

        updateProgress(100, '✓ 完成！', `文件已下载: ${a.download}`);
        showMessage(`✓ 提取成功！文件: ${a.download}`, 'success');
        urlInput.value = '';
        
        setTimeout(() => {
            progressContainer.classList.add('hidden');
        }, 3000);

    } catch (error) {
        console.error('提取音频错误:', error);
        updateProgress(0, '❌ 失败', error.message);
        showMessage(`提取失败: ${error.message}`, 'error');
        setTimeout(() => {
            progressContainer.classList.add('hidden');
        }, 3000);
    } finally {
        isProcessing = false;
        extractBtn.disabled = false;
        pasteBtn.disabled = false;
    }
}

function isValidUrl(url) {
    try {
        new URL(url);
        const lowerUrl = url.toLowerCase();
        return (
            lowerUrl.includes('cctv') || 
            lowerUrl.includes('央视') ||
            lowerUrl.includes('cntv') ||
            lowerUrl.includes('.m3u8') ||
            lowerUrl.includes('.mp4')
        );
    } catch {
        return false;
    }
}

function getFilenameFromResponse(response) {
    const contentDisposition = response.headers.get('content-disposition');
    if (!contentDisposition) return null;
    
    const match = contentDisposition.match(/filename="?([^"]+)"?/);
    return match ? match[1] : null;
}

async function transcribeAudio() {
    const url = urlInput.value.trim();

    if (!url) {
        showMessage('请输入视频链接', 'error');
        return;
    }

    if (!isValidUrl(url)) {
        showMessage('请输入有效的 CCTV 视频链接', 'error');
        return;
    }

    if (!whisperAvailable) {
        showMessage('Whisper 不可用，请先安装: pip install openai-whisper', 'error');
        return;
    }

    if (isProcessing) {
        return;
    }

    isProcessing = true;
    extractBtn.disabled = true;
    pasteBtn.disabled = true;
    errorMessage.classList.add('hidden');
    successMessage.classList.add('hidden');
    progressContainer.classList.remove('hidden');

    const sessionId = generateSessionId();
    console.log('创建转录会话:', sessionId);

    let response = null;

    try {
        updateProgress(0, '准备中...', '正在初始化转录任务');

        const progressPromise = listenProgress(sessionId, '/api/transcribe/progress');

        console.log('发起转录请求...');
        const modelSize = modelSelect.value || 'tiny';
        response = await fetch('/api/transcribe/audio', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                url, 
                format: 'mp3',
                sessionId,
                modelSize
            })
        });

        try {
            await progressPromise;
        } catch (progressError) {
            console.log('进度监听错误（可能已完成）:', progressError.message);
        }

        if (!response.ok) {
            let errorMsg = '转录失败';
            try {
                const error = await response.json();
                errorMsg = error.error || errorMsg;
            } catch (e) {}
            throw new Error(errorMsg);
        }

        const text = await response.text();
        
        updateProgress(100, '✓ 转录完成！', `识别了 ${text.length} 个字符`);
        
        displayText(text, true);
        
        setTimeout(() => {
            progressContainer.classList.add('hidden');
        }, 1500);
        
        showMessage(`✓ 转录成功！`, 'success');
        urlInput.value = '';

    } catch (error) {
        console.error('转录错误:', error);
        updateProgress(0, '❌ 失败', error.message);
        showMessage(`转录失败: ${error.message}`, 'error');
        setTimeout(() => {
            progressContainer.classList.add('hidden');
        }, 3000);
    } finally {
        isProcessing = false;
        extractBtn.disabled = false;
        pasteBtn.disabled = false;
    }
}

function showMessage(message, type = 'info') {
    const messageEl = type === 'error' ? errorMessage : successMessage;
    messageEl.textContent = message;
    messageEl.classList.remove('hidden');

    if (type === 'error') {} 
    else if (type === 'success' || type === 'info') {
        setTimeout(() => {
            messageEl.classList.add('hidden');
        }, 5000);
    }
}

function handleSearch() {
    const keyword = searchInput.value.trim();
    
    if (!keyword) {
        displayText(currentTextContent, false);
        searchCount.classList.add('hidden');
        return;
    }

    const regex = new RegExp(`(${keyword})`, 'gi');
    const highlighted = currentTextContent.replace(regex, '<span class="highlight">$1</span>');
    textContent.innerHTML = highlighted;

    const matches = currentTextContent.match(regex);
    const resultCount = matches ? matches.length : 0;
    searchCount.textContent = `搜索结果: ${resultCount}`;
    searchCount.classList.remove('hidden');
}

async function displayText(text, saveToHistory = false) {
    currentTextContent = text;
    textContent.textContent = text;
    charCount.textContent = `字数: ${text.length}`;
    textResultContainer.classList.remove('hidden');
    
    if (saveToHistory) {
        await addToHistory(text, urlInput.value);
        // 自动生成总结
        setTimeout(() => {
            handleGenerateSummary(text);
        }, 500);
    }
}

async function handleCopyAll() {
    try {
        await navigator.clipboard.writeText(currentTextContent);
        copyBtn.textContent = '✓ 已复制';
        setTimeout(() => {
            copyBtn.innerHTML = '<span>📋 复制</span>';
        }, 2000);
    } catch (error) {
        showMessage('复制失败: ' + error.message, 'error');
    }
}

// 前端繁体转简体字典（备用）
const TRAD_TO_SIMP = {
  '為': '为', '義': '义', '與': '与', '歡': '欢', '節': '节',
  '學': '学', '問': '问', '國': '国', '長': '长', '經': '经',
  '視': '视', '說': '说', '對': '对', '業': '业', '時': '时',
  '體': '体', '現': '现', '無': '无', '來': '来', '實': '实',
  '電': '电', '個': '个', '進': '进', '動': '动', '會': '会',
  '應': '应', '製': '制', '機': '机', '傳': '传', '網': '网'
};

function convertToSimplified(text) {
  if (!text) return text;
  let result = '';
  for (let char of text) {
    result += TRAD_TO_SIMP[char] || char;
  }
  return result;
}

function handleDownloadTxt() {
    const simplifiedContent = convertToSimplified(currentTextContent);
    const blob = new Blob([simplifiedContent], { type: 'text/plain; charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
}

// 历史记录函数
async function addToHistory(text, url) {
    try {
        // 为本次转录生成 UUID
        const uuid = generateUUID();
        currentSessionUUID = uuid;
        
        const response = await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: text,
                url: url,
                source: 'transcribe',
                uuid: uuid  // 添加 UUID 标识
            })
        });

        if (!response.ok) {
            throw new Error('添加历史记录失败');
        }

        const result = await response.json();
        console.log('✓ 历史记录已保存，UUID:', uuid);
        await loadHistory();
    } catch (error) {
        console.error('添加历史记录错误:', error);
    }
}

async function loadHistory() {
    try {
        const response = await fetch('/api/history');
        
        if (!response.ok) {
            throw new Error('加载历史记录失败');
        }

        const result = await response.json();
        
        if (result.success) {
            history = result.data.map(item => ({
                ...item,
                timestamp: new Date(item.timestamp)
            }));
            console.log(`✓ 已加载 ${history.length} 条历史记录`);
        }
    } catch (error) {
        console.error('加载历史记录失败:', error);
        history = [];
    }
    updateHistoryCount();
}

function updateHistoryCount() {
    historyCount.textContent = history.length > 0 ? history.length : '';
}

function openHistory() {
    historyPanel.classList.remove('hidden');
    historyOverlay.classList.remove('hidden');
    renderHistory();
}

function closeHistory() {
    historyPanel.classList.add('hidden');
    historyOverlay.classList.add('hidden');
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<div class="history-empty">暂无历史记录</div>';
        return;
    }

    historyList.innerHTML = history.map(item => `
        <div class="history-item">
            <div class="history-item-title">${escapeHtml(item.text.substring(0, 100))}</div>
            <div class="history-item-meta">
                <span class="history-item-time">${formatTime(item.timestamp)}</span>
                <span class="history-item-size">${item.charCount} 字</span>
            </div>
            <div class="history-item-actions">
                <button class="history-item-view" onclick="viewHistoryItem(${item.id})">查看</button>
                <button class="history-item-delete" onclick="deleteHistoryItem(${item.id})">删除</button>
            </div>
        </div>
    `).join('');
}

function viewHistoryItem(id) {
    const item = history.find(h => h.id === id);
    if (item) {
        displayText(item.text, false);
        closeHistory();
        progressContainer.classList.add('hidden');
        textResultContainer.classList.remove('hidden');
        
        // 使用 UUID 加载本地总结，如果没有 UUID 则生成新的
        if (item.uuid) {
            console.log('🔍 使用 UUID 加载本地总结，UUID:', item.uuid);
            loadSummaryByUUID(item.uuid, item.text);
        } else {
            console.log('⚠️ 调用 API 生成新的总结');
            setTimeout(() => {
                handleGenerateSummary(item.text);
            }, 300);
        }
    }
}

/**
 * 通过 UUID 加载本地保存的总结
 * 性能最优：从列表直接查找，无需逐个查询每个归档
 * 如果 UUID 为 null 或找不到，则尝试遍历所有归档查找有效的 summary
 */
async function loadSummaryByUUID(uuid, text) {
    try {
        console.log('📂 通过 UUID 查询对应的归档...', 'UUID:', uuid);
        
        // 查询所有归档列表（一次性请求）
        const response = await fetch('/api/archive');
        
        if (!response.ok) {
            console.warn('无法获取归档列表，将调用 API 生成');
            setTimeout(() => {
                handleGenerateSummary(text);
            }, 300);
            return;
        }
        
        const archiveListData = await response.json();
        const archives = archiveListData.data || [];
        
        // 优先通过 UUID 查找
        let matchedArchive = null;
        if (uuid) {
            matchedArchive = archives.find(archive => archive.uuid === uuid);
            if (matchedArchive) {
                console.log('✓ 通过 UUID 找到归档:', matchedArchive.folderName);
            }
        }
        
        // 如果 UUID 为空或未找到匹配归档，直接调用 API 生成当前文本的总结
        if (!matchedArchive) {
            console.warn('⚠️ 未找到匹配 UUID 的归档，将直接调用 API 生成总结');
            setTimeout(() => {
                handleGenerateSummary(text);
            }, 300);
            return;
        }
        
        if (matchedArchive && matchedArchive.folderName) {
            // 直接加载该归档的 summary
            const archiveResponse = await fetch(`/api/archive/${matchedArchive.folderName}`);
            
            if (!archiveResponse.ok) {
                console.warn('归档文件不存在，将调用 API 生成');
                setTimeout(() => {
                    handleGenerateSummary(text);
                }, 300);
                return;
            }
            
            const archiveData = await archiveResponse.json();
            
            if (archiveData.data?.files?.summaryMarkdown) {
                console.log('✓ 从归档加载总结成功');
                summaryContainer.classList.remove('hidden');
                const contentContainer = summaryContainer.querySelector('.summary-content');
                if (contentContainer) {
                    contentContainer.innerHTML = '<div class="summary-loading">正在加载总结...</div>';
                }
                
                // 解析 Markdown 并显示，同时保存 UUID
                displaySummaryFromMarkdown(archiveData.data.files.summaryMarkdown);
                currentSessionUUID = uuid || matchedArchive.uuid || currentSessionUUID;
            } else {
                console.warn('归档中没有 summary.md，将调用 API 生成');
                setTimeout(() => {
                    handleGenerateSummary(text);
                }, 300);
            }
        } else {
            console.warn('未找到对应的本地归档，将调用 API 生成');
            setTimeout(() => {
                handleGenerateSummary(text);
            }, 300);
        }
    } catch (error) {
        console.error('通过 UUID 加载总结失败:', error);
        // 降级到 API 生成
        setTimeout(() => {
            handleGenerateSummary(text);
        }, 300);
    }
}

async function deleteHistoryItem(id) {
    if (confirm('确定要删除这条记录吗？')) {
        try {
            const response = await fetch(`/api/history/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('删除失败');
            }

            await loadHistory();
            renderHistory();
            showMessage('✓ 已删除历史记录', 'success');
        } catch (error) {
            console.error('删除历史记录失败:', error);
            showMessage('删除失败: ' + error.message, 'error');
        }
    }
}

async function handleClearHistory() {
    if (confirm('确定要清空所有历史记录吗？这操作不可撤销。')) {
        try {
            const response = await fetch('/api/history', {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('清空失败');
            }

            await loadHistory();
            renderHistory();
            showMessage('✓ 已清空所有历史记录', 'success');
        } catch (error) {
            console.error('清空历史记录失败:', error);
            showMessage('清空失败: ' + error.message, 'error');
        }
    }
}

function formatTime(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    
    return date.toLocaleDateString('zh-CN');
}

/**
 * 清理 Markdown 中多余的符号和格式
 */
function cleanMarkdownFormatting(text) {
    if (!text) return text;
    
    // 移除 Markdown 的加粗符号，但保留内容
    text = text.replace(/\*\*([^*]+)\*\*:/g, '$1:');
    
    // 【问题】这类小标题保留但清理格式
    text = text.replace(/【([^】]+)】/g, '【$1】');
    
    // 移除多余的 Markdown 链接格式 [文本](url) -> 文本
    text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    
    // 移除代码块标记
    text = text.replace(/`([^`]+)`/g, '$1');
    
    // 移除 HTML 注释
    text = text.replace(/<!--[\s\S]*?-->/g, '');
    
    return text;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ========================
// 总结功能相关函数
// ========================

/**
 * 生成文本总结
 */
async function handleGenerateSummary(text) {
    if (!text || text.length < 50) {
        showMessage('文本过短，无法进行总结', 'error');
        return;
    }

    try {
        summaryContainer.classList.remove('hidden');
        const contentContainer = summaryContainer.querySelector('.summary-content');
        if (contentContainer) {
            contentContainer.innerHTML = '<div class="summary-loading">正在生成总结...</div>';
        }
        
        const response = await fetch('/api/summarize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '总结失败');
        }

        const result = await response.json();
        
        if (result.success) {
            currentSummary = result;
            displaySummary(result);
            // 自动保存到归档
            await saveToArchive(text, result);
            showMessage('✓ 总结完成！已保存到归档', 'success');
        } else {
            throw new Error(result.error || '总结生成失败');
        }

    } catch (error) {
        console.error('总结错误:', error);
        const contentContainer = summaryContainer.querySelector('.summary-content');
        if (contentContainer) {
            contentContainer.innerHTML = `<div class="summary-loading" style="color: var(--error-color);">✗ 总结生成失败: ${error.message}</div>`;
        }
        showMessage(`总结失败: ${error.message}`, 'error');
        
        // 即使总结失败，也保存原始文本到归档
        try {
            await saveToArchive(text, null);
            console.log('✓ 原始文本已保存到归档（总结失败）');
        } catch (archiveError) {
            console.error('保存归档失败:', archiveError);
        }
    }
}

/**
 * 重新生成总结
 */
function handleRegenerateSummary() {
    if (currentTextContent) {
        handleGenerateSummary(currentTextContent);
    }
}

/**
 * 从 Markdown 内容中解析并显示总结（用于加载本地归档）
 */
function displaySummaryFromMarkdown(markdownContent) {
    try {
        // 从 Markdown 中提取各个部分
        const summary = {
            success: true,
            mainThesis: extractMarkdownSection(markdownContent, '① 【主旨论点') || '',
            background: extractMarkdownSection(markdownContent, '② 【背景') || '',
            problems: extractMarkdownList(markdownContent, '③ 【存在的问题'),
            causes: extractMarkdownList(markdownContent, '④ 【原因分析'),
            impacts: extractMarkdownSection(markdownContent, '⑤ 【影响') || '',
            successExperience: extractMarkdownList(markdownContent, '⑥ 【经验做法'),
            suggestions: extractMarkdownList(markdownContent, '⑦ 【对策建议'),
            significance: extractMarkdownSection(markdownContent, '⑧ 【价值意义') || ''
        };
        
        currentSummary = summary; // 保存到全局变量，以便其他按钮使用
        currentSessionUUID = summary.uuid || currentSessionUUID; // 保存 UUID
        displaySummary(summary);
        showMessage('✓ 已从本地加载总结', 'success');
    } catch (error) {
        console.error('解析 Markdown 总结失败:', error);
        const contentContainer = summaryContainer.querySelector('.summary-content');
        if (contentContainer) {
            contentContainer.innerHTML = `<div class="summary-loading" style="color: var(--error-color);">解析总结失败: ${error.message}</div>`;
        }
    }
}

/**
 * 从 Markdown 中提取指定小节的内容
 */
function extractMarkdownSection(markdown, sectionTitle) {
    try {
        const escapedTitle = sectionTitle.replace(/[【】]/g, '\\$&');
        const regex = new RegExp(`## ${escapedTitle}.*?\\n\\n([\\s\\S]*?)(?=\\n\\n---\\n\\n|$)`, 'i');
        const match = markdown.match(regex);
        if (match && match[1]) {
            let content = match[1].replace(/\n{2,}/g, '\n').trim();
            // 清理 Markdown 格式符号
            content = cleanMarkdownFormatting(content);
            return content;
        }
    } catch (e) {
        console.error('提取小节失败:', e);
    }
    return '';
}

/**
 * 从 Markdown 中提取列表项
 */
function extractMarkdownList(markdown, sectionTitle) {
    try {
        // 对于对策建议，使用特殊处理
        if (sectionTitle.includes('对策建议')) {
            return extractMarkdownSuggestions(markdown);
        }
        
        const escapedTitle = sectionTitle.replace(/[【】]/g, '\\$&');
        const regex = new RegExp(`## ${escapedTitle}.*?\\n\\n([\\s\\S]*?)(?=\\n\\n---|$)`, 'i');
        const match = markdown.match(regex);
        if (match && match[1]) {
            const items = [];
            const lines = match[1].split('\n');
            for (const line of lines) {
                const itemMatch = line.match(/^\d+\.\s+(.+)$/);
                if (itemMatch) {
                    let item = itemMatch[1].trim();
                    // 清理 Markdown 格式符号
                    item = cleanMarkdownFormatting(item);
                    items.push(item);
                }
            }
            return items;
        }
    } catch (e) {
        console.error('提取列表失败:', e);
    }
    return [];
}

/**
 * 从 Markdown 中提取结构化的对策建议
 */
function extractMarkdownSuggestions(markdown) {
    try {
        const suggestions = [];
        // 查找对策建议部分 - 从 ## ⑦ 开始，到下一个 --- 或 ## ⑧ 结束
        const suggestionMatch = markdown.match(/## ⑦ 【对策建议】([\s\S]*?)(?=\n---|\n## ⑧|$)/);
        if (!suggestionMatch || !suggestionMatch[1]) {
            console.warn('⚠️ 未找到对策建议部分');
            return [];
        }
        
        const content = suggestionMatch[1];
        console.log('📍 提取的对策建议内容长度:', content.length);
        const lines = content.split('\n');
        let currentSuggestion = null;
        let currentMeasures = [];
        let inMeasures = false;
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const trimmedLine = line.trim();
            
            // 跳过空行和说明行
            if (!trimmedLine || trimmedLine === '怎么解决问题？') {
                continue;
            }
            
            // 检测新建议的开始 (格式: 1. 【建议1】 或 1.【建议1】)
            const suggMatch = trimmedLine.match(/^\d+\.\s*【建议\d+】/);
            if (suggMatch) {
                // 保存前一个建议
                if (currentSuggestion) {
                    if (inMeasures && currentMeasures.length > 0) {
                        currentSuggestion.重点措施 = currentMeasures;
                    }
                    suggestions.push(currentSuggestion);
                    console.log('✓ 保存建议:', currentSuggestion);
                }
                // 开始新建议
                currentSuggestion = {};
                currentMeasures = [];
                inMeasures = false;
                console.log('📌 开始新建议:', trimmedLine);
            }
            // 提取政策目的
            else if (trimmedLine.startsWith('政策目的：')) {
                let goalContent = trimmedLine.replace('政策目的：', '').trim();
                // 清理 Markdown 格式
                goalContent = cleanMarkdownFormatting(goalContent);
                if (currentSuggestion && goalContent) {
                    currentSuggestion.政策目的 = goalContent;
                    console.log('  ├─ 政策目的:', goalContent.substring(0, 40) + '...');
                }
                inMeasures = false;
            }
            // 检测重点措施部分的开始
            else if (trimmedLine === '重点措施：') {
                currentMeasures = [];
                inMeasures = true;
                console.log('  ├─ 开始重点措施');
            }
            // 提取重点措施的具体项
            else if (inMeasures && trimmedLine.match(/^\d+\)\s+/)) {
                let measure = trimmedLine.replace(/^\d+\)\s+/, '').trim();
                // 清理 Markdown 格式
                measure = cleanMarkdownFormatting(measure);
                if (measure) {
                    currentMeasures.push(measure);
                    console.log('    └─ 措施:', measure.substring(0, 40) + '...');
                }
            }
            // 提取推进方式
            else if (trimmedLine.startsWith('推进方式：')) {
                let wayContent = trimmedLine.replace('推进方式：', '').trim();
                // 清理 Markdown 格式
                wayContent = cleanMarkdownFormatting(wayContent);
                if (currentSuggestion && wayContent) {
                    if (inMeasures && currentMeasures.length > 0) {
                        currentSuggestion.重点措施 = currentMeasures;
                        currentMeasures = [];
                        inMeasures = false;
                    }
                    currentSuggestion.推进方式 = wayContent;
                    console.log('  ├─ 推进方式:', wayContent.substring(0, 40) + '...');
                }
            }
            // 提取预期效果
            else if (trimmedLine.startsWith('预期效果：')) {
                let effectContent = trimmedLine.replace('预期效果：', '').trim();
                // 清理 Markdown 格式
                effectContent = cleanMarkdownFormatting(effectContent);
                if (currentSuggestion && effectContent) {
                    currentSuggestion.预期效果 = effectContent;
                    console.log('  └─ 预期效果:', effectContent.substring(0, 40) + '...');
                }
            }
        }
        
        // 保存最后一个建议
        if (currentSuggestion) {
            if (inMeasures && currentMeasures.length > 0) {
                currentSuggestion.重点措施 = currentMeasures;
            }
            suggestions.push(currentSuggestion);
            console.log('✓ 保存最后一个建议:', currentSuggestion);
        }
        
        console.log('✓ 提取对策建议完成，共:', suggestions.length, '条');
        return suggestions;
    } catch (e) {
        console.error('❌ 提取对策建议失败:', e);
        return [];
    }
}

/**
 * 显示总结结果
 */
function displaySummary(summaryData) {
    if (!summaryData || !summaryData.success) {
        const contentContainer = summaryContainer.querySelector('.summary-content');
        if (contentContainer) {
            contentContainer.innerHTML = '<div class="summary-loading" style="color: var(--error-color);">✗ 总结数据错误</div>';
        }
        return;
    }

    try {
        // 构建八层梳理的 HTML 内容
        const lines = [];
        
        // ①主旨论点
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>① 【主旨论点 / 中心思想】</h4>');
        lines.push('<p>' + escapeHtml(summaryData.mainThesis || '核心观点待提炼') + '</p>');
        lines.push('</div>');
        
        // ②背景/现状
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>② 【背景 / 现状】</h4>');
        lines.push('<p>' + escapeHtml(summaryData.background || '背景信息待补充') + '</p>');
        lines.push('</div>');
        
        // ③存在的问题
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>③ 【存在的问题 / 挑战】</h4>');
        if (summaryData.problems && summaryData.problems.length > 0) {
            lines.push('<ul style="list-style: disc; padding-left: 24px; margin: 0;">');
            summaryData.problems.filter(p => p && p.trim()).forEach(problem => {
                lines.push('<li style="margin: 6px 0; padding-left: 8px; color: #34495e; line-height: 1.6;">' + escapeHtml(problem) + '</li>');
            });
            lines.push('</ul>');
        } else {
            lines.push('<p style="color: #999;">问题分析待补充</p>');
        }
        lines.push('</div>');
        
        // ④原因分析
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>④ 【原因分析】</h4>');
        if (summaryData.causes && summaryData.causes.length > 0) {
            lines.push('<ul style="list-style: disc; padding-left: 24px; margin: 0;">');
            summaryData.causes.filter(c => c && c.trim()).forEach(cause => {
                lines.push('<li style="margin: 6px 0; padding-left: 8px; color: #34495e; line-height: 1.6;">' + escapeHtml(cause) + '</li>');
            });
            lines.push('</ul>');
        } else {
            lines.push('<p style="color: #999;">原因分析待补充</p>');
        }
        lines.push('</div>');
        
        // ⑤影响/后果
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>⑤ 【影响 / 后果】</h4>');
        lines.push('<p>' + escapeHtml(summaryData.impacts || '影响分析待补充') + '</p>');
        lines.push('</div>');
        
        // ⑥经验做法
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>⑥ 【经验做法 / 成功模式】</h4>');
        if (summaryData.successExperience && summaryData.successExperience.length > 0) {
            lines.push('<ul style="list-style: disc; padding-left: 24px; margin: 0;">');
            summaryData.successExperience.filter(e => e && e.trim()).forEach(exp => {
                lines.push('<li style="margin: 6px 0; padding-left: 8px; color: #34495e; line-height: 1.6;">' + escapeHtml(exp) + '</li>');
            });
            lines.push('</ul>');
        } else {
            lines.push('<p style="color: #999;">经验做法待补充</p>');
        }
        lines.push('</div>');
        
        // ⑦对策建议
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>⑦ 【对策建议】</h4>');
        if (summaryData.suggestions && summaryData.suggestions.length > 0) {
            lines.push('<div style="display: flex; flex-direction: column; gap: 14px;">');
            summaryData.suggestions.filter(s => {
                if (!s) return false;
                if (typeof s === 'object' && s !== null) {
                    return !!(s.政策目的 || s.重点措施 || s.推进方式 || s.预期效果);
                }
                const str = typeof s === 'string' ? s : JSON.stringify(s);
                return str.trim().length > 0;
            }).forEach(suggestion => {
                lines.push('<div style="border-left: 4px solid #4CAF50; padding: 12px; background-color: #f9f9f9; border-radius: 4px; font-size: 14px;">');
                // 支持对象和字符串两种格式
                if (typeof suggestion === 'object' && suggestion !== null) {
                    // 对象格式
                    lines.push(formatStructuredSuggestion(suggestion));
                } else {
                    // 字符串格式
                    const suggestionStr = typeof suggestion === 'string' ? suggestion : JSON.stringify(suggestion);
                    if (suggestionStr.includes('政策目的') || suggestionStr.includes('重点措施') || suggestionStr.includes('推进方式')) {
                        lines.push(formatStructuredSuggestion(suggestionStr));
                    } else {
                        lines.push('<p style="margin: 0; line-height: 1.6;">' + escapeHtml(suggestionStr) + '</p>');
                    }
                }
                lines.push('</div>');
            });
            lines.push('</div>');
        } else {
            lines.push('<p style="color: #999;">对策建议待补充</p>');
        }
        lines.push('</div>');
        
        // ⑧价值意义
        lines.push('<div class="summary-section-item">');
        lines.push('<h4>⑧ 【价值意义 / 启示】</h4>');
        lines.push('<p>' + escapeHtml(summaryData.significance || '启示意义待深化') + '</p>');
        lines.push('</div>');
        
        // 显示内容到 summary-content 而不是整个 summaryContainer（保留按钮）
        const contentContainer = summaryContainer.querySelector('.summary-content');
        if (contentContainer) {
            contentContainer.innerHTML = lines.join('\n');
        }
        
        // 显示总结容器 - 延迟确保 DOM 完全更新
        setTimeout(() => {
            summaryContainer.classList.remove('hidden');
        }, 100);
        
        console.log('✓ 八层梳理总结显示完成');
    } catch (error) {
        console.error('显示总结失败:', error);
        const contentContainer = summaryContainer.querySelector('.summary-content');
        if (contentContainer) {
            contentContainer.innerHTML = `<div class="summary-loading" style="color: var(--error-color);">✗ 显示总结失败: ${error.message}</div>`;
        }
    }
}

/**
 * 切换总结展开/折叠
 */
function handleToggleSummary() {
    const content = summaryContainer.querySelector('.summary-content');
    if (content.style.display === 'none') {
        content.style.display = 'grid';
        collapseSummaryBtn.textContent = '↑';
    } else {
        content.style.display = 'none';
        collapseSummaryBtn.textContent = '↓';
    }
}

/**
 * 复制总结内容（八层梳理格式）
 */
async function handleCopySummary() {
    if (!currentSummary) {
        showMessage('还没有总结内容', 'error');
        return;
    }

    try {
        let parts = [];
        
        // 按八层梳理模板组织内容
        parts.push('【主旨论点 / 中心思想】');
        parts.push(currentSummary.mainThesis || '核心观点待提炼');
        parts.push('');
        
        parts.push('【背景 / 现状】');
        parts.push(currentSummary.background || '背景信息待补充');
        parts.push('');
        
        if (currentSummary.problems && currentSummary.problems.length > 0) {
            parts.push('【存在的问题 / 挑战】');
            currentSummary.problems.forEach(p => parts.push('• ' + p));
            parts.push('');
        }
        
        if (currentSummary.causes && currentSummary.causes.length > 0) {
            parts.push('【原因分析】');
            currentSummary.causes.forEach(c => parts.push('• ' + c));
            parts.push('');
        }
        
        parts.push('【影响 / 后果】');
        parts.push(currentSummary.impacts || '影响分析待补充');
        parts.push('');
        
        if (currentSummary.successExperience && currentSummary.successExperience.length > 0) {
            parts.push('【经验做法 / 成功模式】');
            currentSummary.successExperience.forEach(e => parts.push('• ' + e));
            parts.push('');
        }
        
        if (currentSummary.suggestions && currentSummary.suggestions.length > 0) {
            parts.push('【对策建议】');
            currentSummary.suggestions.forEach(s => { const str = typeof s === 'string' ? s : JSON.stringify(s); parts.push('• ' + str); });
            parts.push('');
        }
        
        parts.push('【价值意义 / 启示】');
        parts.push(currentSummary.significance || '启示意义待深化');
        parts.push('');
        
        parts.push('---');
        parts.push('【统计信息】');
        parts.push('问题数: ' + (currentSummary.problems?.length || 0));
        parts.push('原因数: ' + (currentSummary.causes?.length || 0));
        parts.push('经验数: ' + (currentSummary.successExperience?.length || 0));
        parts.push('建议数: ' + (currentSummary.suggestions?.length || 0));
        parts.push('原文字数: ' + (currentSummary.wordCount || 0));
        parts.push('来源: ' + (currentSummary.source === 'deepseek' ? 'DeepSeek API' : '本地'));
        
        let summaryText = parts.join('\n');
        // 转换繁体字为简体字
        summaryText = convertToSimplified(summaryText);

        await navigator.clipboard.writeText(summaryText);
        copySummaryBtn.textContent = '✓ 已复制';
        setTimeout(() => {
            copySummaryBtn.innerHTML = '<span>📋 复制总结</span>';
        }, 2000);
        showMessage('✓ 八层梳理总结已复制到剪贴板', 'success');
    } catch (error) {
        showMessage('复制总结失败: ' + error.message, 'error');
    }
}

/**
 * 保存快照 - 生成当前总结的HTML快照
 */
async function handleSaveSnapshot() {
    if (!currentSummary) {
        showMessage('还没有总结内容', 'error');
        return;
    }

    try {
        showMessage('正在生成图片...', 'info');
        
        // 获取自定义标题
        const customTitleInput = document.getElementById('customTitleInput');
        const customTitle = customTitleInput ? customTitleInput.value.trim() : '';
        
        // 创建临时容器用于渲染
        const tempContainer = document.createElement('div');
        tempContainer.style.cssText = 'position: fixed; left: -9999px; top: -9999px; width: 1200px; background: white; padding: 40px; font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif;';
        tempContainer.innerHTML = generateSnapshotContent(currentSummary, customTitle);
        document.body.appendChild(tempContainer);
        
        // 使用html2canvas生成图片
        if (typeof html2canvas === 'undefined') {
            throw new Error('图片生成库未加载，请稍候重试');
        }
        
        const canvas = await html2canvas(tempContainer, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        // 将canvas转换为图片
        const image = canvas.toDataURL('image/png');
        
        // 生成文件名
        const now = new Date();
        const filename = `AI总结_${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}_${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}.png`;
        
        // 下载图片
        const link = document.createElement('a');
        link.href = image;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 清理临时元素
        document.body.removeChild(tempContainer);
        
        // 隐藏"正在生成"消息后，显示成功消息
        successMessage.classList.add('hidden');
        showMessage('✓ 快照图片已保存', 'success');
    } catch (error) {
        console.error('保存快照失败:', error);
        showMessage('保存快照失败: ' + error.message, 'error');
    }
}

/**
 * 生成快照内容（用于图片导出）
 */
function generateSnapshotContent(summary, customTitle) {
    const lines = [];
    
    // 使用与网页相同的系统字体
    const fontFamily = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif";
    
    // 配色方案 - 根据内容类型区分
    const colorScheme = {
    mainThesis:   { bg: '#eef2ff', border: '#6366f1', text: '#3730a3' },  // 靛紫
    background:   { bg: '#f1f5f9', border: '#3b82f6', text: '#1e3a8a' },  // 中性偏蓝
    problems:     { bg: '#fff1f2', border: '#f43f5e', text: '#b91c1c' },  // 柔和红
    causes:       { bg: '#fffbeb', border: '#fbbf24', text: '#92400e' },  // 柔黄橙
    impacts:      { bg: '#ecfdf5', border: '#34d399', text: '#065f46' },  // 柔绿
    experiences:  { bg: '#ecfdf5', border: '#34d399', text: '#065f46' },  // 经验=绿
    suggestions:  { bg: '#f0f9ff', border: '#38bdf8', text: '#075985' },  // 建议=青蓝
    value:        { bg: '#faf5ff', border: '#a78bfa', text: '#6d28d9' }   // 价值=淡紫
    };
    
    // 移动端优化 - 为微信分享优化的样式
    const isMobileOptimized = true; // 启用移动端优化
    
    // 统一的内容宽度和间距
    const contentWidth = '100%';
    const contentPadding = '12px';
    const sectionMarginX = '12px';
    
    // 移动端响应式样式定义
    const styles = {
        // 容器样式 - 充满宽度
        containerStyle: `font-family: ${fontFamily}; background: white; padding: 0; margin: 0; width: 100%;`,
        // 页眉样式 - 优化对齐
        headerStyle: `text-align: center; margin-bottom: 20px; padding: 16px ${contentPadding}; border-bottom: 2px solid #667eea; position: relative;`,
        // 标题
        titleStyle: `font-size: 24px; font-weight: 700; color: #1a1a2e; margin: 0 0 6px 0; letter-spacing: 0.5px; font-family: ${fontFamily};`,
        // 时间戳
        timestampStyle: `color: #7f8c8d; font-size: 12px; margin: 0; letter-spacing: 0.3px; font-family: ${fontFamily};`,
        // Section容器 - 完美对齐
        sectionStyle: (color) => `margin-bottom: 12px; padding: ${contentPadding}; margin-left: ${sectionMarginX}; margin-right: ${sectionMarginX}; border-radius: 8px; border-left: 4px solid ${color.border}; background-color: ${color.bg}; font-family: ${fontFamily};`,
        // Section标题 - 对齐统一
        sectionTitleStyle: `font-size: 15px; font-weight: 700; color: #1a1a2e; margin: 0 0 10px 0; display: flex; align-items: center; font-family: ${fontFamily};`,
        // 段落文本
        paragraphStyle: `color: #34495e; line-height: 1.7; margin: 0; font-size: 14px; font-family: ${fontFamily};`,
        // 列表项 - 对齐优化
        listItemStyle: `margin-bottom: 8px; line-height: 1.6; padding-left: 4px; margin-left: 0; color: #34495e; font-size: 14px; font-family: ${fontFamily};`
    };
    
    // 标题 - 使用自定义标题或默认标题
    const title = customTitle || '📊 AI 八层梳理总结';
    
    // 创建正确顺序的HTML头部
    const htmlHead = [
        '<!DOCTYPE html>',
        '<html lang="zh-CN">',
        '<head>',
        '<meta charset="UTF-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">',
        '<style>',
        'html, body { margin: 0; padding: 0; width: 100%; }',
        '.snapshot-container { width: 100%; background: white; margin: 0; padding: 0; }',
        '</style>',
        '</head>',
        '<body>',
        '<div class="snapshot-container" style="width: 100%; margin: 0; padding: 0; background: white;">'
    ];
    
    // 将头部插入到开头
    lines.unshift(...htmlHead);
    
    lines.push(`<div style="${styles.headerStyle}">`);
    lines.push(`<h1 style="${styles.titleStyle};">` + escapeHtml(title) + '</h1>');
    lines.push(`<p style="${styles.timestampStyle};">生成时间: ` + new Date().toLocaleString('zh-CN') + '</p>');
    lines.push('</div>');
    
    // ①主旨论点
    lines.push(`<div style="${styles.sectionStyle(colorScheme.mainThesis)}">`);
    lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">①</span>【主旨论点】</h2>`);
    lines.push(`<p style="${styles.paragraphStyle};">` + escapeHtml(summary.mainThesis || '核心观点待提炼') + '</p>');
    lines.push('</div>');
    
    // ②背景/现状
    lines.push(`<div style="${styles.sectionStyle(colorScheme.background)}">`);
    lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">②</span>【背景 / 现状】</h2>`);
    lines.push(`<p style="${styles.paragraphStyle};">` + escapeHtml(summary.background || '背景信息待补充') + '</p>');
    lines.push('</div>');
    
    // ③存在的问题
    if (summary.problems && summary.problems.length > 0) {
        lines.push(`<div style="${styles.sectionStyle(colorScheme.problems)}">`);
        lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">③</span>【存在的问题】</h2>`);
        lines.push('<ul style="margin: 0 0 0 0; padding-left: 16px; color: #34495e; list-style-image: url(\'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2210%22 height=%2210%22><circle cx=%225%22 cy=%225%22 r=%224%22 fill=%22%23ff6b6b%22/></svg>\');">');
        summary.problems.filter(p => p && p.trim()).forEach(p => {
            lines.push('<li style="margin-bottom: 8px; line-height: 1.6; padding-left: 6px; color: #34495e; font-size: 15px;">' + escapeHtml(p) + '</li>');
        });
        lines.push('</ul>');
        lines.push('</div>');
    }
    
    // ④原因分析
    if (summary.causes && summary.causes.length > 0) {
        lines.push(`<div style="${styles.sectionStyle(colorScheme.causes)}">`);
        lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">④</span>【原因分析】</h2>`);
        lines.push('<ul style="margin: 0 0 0 0; padding-left: 16px; color: #34495e; list-style-image: url(\'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2210%22 height=%2210%22><circle cx=%225%22 cy=%225%22 r=%224%22 fill=%22%23ffa500%22/></svg>\');">');
        summary.causes.filter(c => c && c.trim()).forEach(c => {
            lines.push('<li style="margin-bottom: 8px; line-height: 1.6; padding-left: 6px; color: #34495e; font-size: 15px;">' + escapeHtml(c) + '</li>');
        });
        lines.push('</ul>');
        lines.push('</div>');
    }
    
    // ⑤影响/后果
    lines.push(`<div style="${styles.sectionStyle(colorScheme.impacts)}">`);
    lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">⑤</span>【影响 / 后果】</h2>`);
    lines.push(`<p style="${styles.paragraphStyle};">` + escapeHtml(summary.impacts || '影响分析待补充') + '</p>');
    lines.push('</div>');
    
    // ⑥经验做法
    if (summary.successExperience && summary.successExperience.length > 0) {
        lines.push(`<div style="${styles.sectionStyle(colorScheme.experiences)}">`);
        lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">⑥</span>【经验做法 / 成功模式】</h2>`);
        lines.push('<ul style="margin: 0 0 0 0; padding-left: 16px; color: #34495e; list-style-image: url(\'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2210%22 height=%2210%22><circle cx=%225%22 cy=%225%22 r=%224%22 fill=%22%2322c55e%22/></svg>\');">');
        summary.successExperience.filter(e => e && e.trim()).forEach(e => {
            lines.push('<li style="margin-bottom: 8px; line-height: 1.6; padding-left: 6px; color: #34495e; font-size: 15px;">' + escapeHtml(e) + '</li>');
        });
        lines.push('</ul>');
        lines.push('</div>');
    }
    
    // ⑦对策建议
    if (summary.suggestions && summary.suggestions.length > 0) {
        lines.push(`<div style="${styles.sectionStyle(colorScheme.suggestions)}">`);
        lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">⑦</span>【对策建议】</h2>`);
        summary.suggestions.forEach((s, idx) => {
            lines.push('<div style="margin-bottom: 16px; padding: 14px; background: white; border-radius: 5px; border-left: 4px solid #22c55e; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">');
            if (typeof s === 'object' && s !== null) {
                if (s.政策目的) lines.push('<p style="margin: 0 0 8px 0; color: #34495e; font-size: 15px;"><strong style="color: #22c55e;">政策目的：</strong> ' + escapeHtml(s.政策目的) + '</p>');
                if (s.重点措施 && Array.isArray(s.重点措施)) {
                    lines.push('<p style="margin: 8px 0 6px 0; color: #34495e; font-size: 15px; font-weight: 600;"><strong style="color: #22c55e;">重点措施：</strong></p>');
                    lines.push('<ul style="margin: 0; padding-left: 24px;">');
                    s.重点措施.forEach(m => {
                        lines.push('<li style="margin: 4px 0; color: #34495e; font-size: 14px; line-height: 1.6;">' + escapeHtml(m) + '</li>');
                    });
                    lines.push('</ul>');
                }
                if (s.推进方式) lines.push('<p style="margin: 8px 0 0 0; color: #34495e; font-size: 15px;"><strong style="color: #22c55e;">推进方式：</strong> ' + escapeHtml(s.推进方式) + '</p>');
                if (s.预期效果) lines.push('<p style="margin: 8px 0 0 0; color: #34495e; font-size: 15px;"><strong style="color: #22c55e;">预期效果：</strong> ' + escapeHtml(s.预期效果) + '</p>');
            } else {
                lines.push('<p style="margin: 0; color: #34495e; line-height: 1.6; font-size: 15px;">' + escapeHtml(String(s)) + '</p>');
            }
            lines.push('</div>');
        });
        lines.push('</div>');
    }
    
    // ⑧价值意义
    lines.push(`<div style="${styles.sectionStyle(colorScheme.value)}">`);
    lines.push(`<h2 style="${styles.sectionTitleStyle}"><span style="font-size: 18px; margin-right: 6px;">⑧</span>【价值意义 / 启示】</h2>`);
    lines.push(`<p style="${styles.paragraphStyle};">` + escapeHtml(summary.significance || '启示意义待深化') + '</p>');
    lines.push('</div>');
    
    // 底部统计 - 移动端优化，添加水平边距
    const statsStyle = `margin-top: ${isMobileOptimized ? '24px' : '40px'}; margin-left: 12px; margin-right: 12px; margin-bottom: 12px; padding: ${isMobileOptimized ? '12px' : '20px'}; text-align: center; background: #f5f5f5; border-radius: 6px; border-top: 2px solid #ddd;`;
    const statsFontSize = isMobileOptimized ? '12px' : '13px';
    lines.push(`<div style="${statsStyle}">`);
    lines.push(`<p style="font-size: ${statsFontSize}; color: #666; margin: 0; letter-spacing: 0.5px; line-height: 1.5;">`);
    lines.push('<span style="margin: 0 6px; display: inline-block;">📌 问题: <strong>' + (summary.problems?.length || 0) + '</strong> 个</span>');
    lines.push('<span style="margin: 0 6px; display: inline-block;">📌 原因: <strong>' + (summary.causes?.length || 0) + '</strong> 个</span>');
    lines.push('<span style="margin: 0 6px; display: inline-block;">📌 经验: <strong>' + (summary.successExperience?.length || 0) + '</strong> 个</span>');
    lines.push('<span style="margin: 0 6px; display: inline-block;">📌 建议: <strong>' + (summary.suggestions?.length || 0) + '</strong> 个</span>');
    lines.push('</p>');
    lines.push('</div>');
    
    // 关闭HTML标签
    lines.push('</div>'); // 关闭.snapshot-container
    lines.push('</body>');
    lines.push('</html>');
    
    return lines.join('');
}

/**
 * 生成快照HTML
 */
function generateSnapshotHTML(summary, timestamp, customTitle) {
    const title = customTitle || '📊 AI 八层梳理总结';
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI总结快照</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #f5f5f5; }
        .container { max-width: 900px; margin: 20px auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #667eea; }
        .title { font-size: 28px; font-weight: 700; color: #1a1a1a; margin-bottom: 12px; letter-spacing: 0.5px; }
        .timestamp { font-size: 13px; color: #888; letter-spacing: 0.3px; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 16px; font-weight: 600; color: #34495e; margin-bottom: 12px; padding-bottom: 8px; border-left: 4px solid #667eea; padding-left: 12px; }
        .section-content { font-size: 14px; line-height: 1.8; color: #555; }
        .section-content p { margin-bottom: 10px; }
        .section-content ul { margin: 0; padding-left: 24px; list-style: disc; }
        .section-content li { margin-bottom: 10px; padding-left: 6px; line-height: 1.6; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; font-size: 12px; color: #999; }
        @media print { body { background: white; } .container { box-shadow: none; margin: 0; } }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="title">${escapeHtml(title)}</div>
            <div class="timestamp">生成时间: ${timestamp}</div>
        </div>
        
        <div class="section">
            <div class="section-title">① 【主旨论点 / 中心思想】</div>
            <div class="section-content"><p>${escapeHtml(summary.mainThesis || '核心观点待提炼')}</p></div>
        </div>
        
        <div class="section">
            <div class="section-title">② 【背景 / 现状】</div>
            <div class="section-content"><p>${escapeHtml(summary.background || '背景信息待补充')}</p></div>
        </div>
        
        ${summary.problems && summary.problems.length > 0 ? `
        <div class="section">
            <div class="section-title">③ 【存在的问题 / 挑战】</div>
            <div class="section-content"><ul>${summary.problems.filter(p => p && p.trim()).map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul></div>
        </div>
        ` : ''}
        
        ${summary.causes && summary.causes.length > 0 ? `
        <div class="section">
            <div class="section-title">④ 【原因分析】</div>
            <div class="section-content"><ul>${summary.causes.filter(c => c && c.trim()).map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul></div>
        </div>
        ` : ''}
        
        <div class="section">
            <div class="section-title">⑤ 【影响 / 后果】</div>
            <div class="section-content"><p>${escapeHtml(summary.impacts || '影响分析待补充')}</p></div>
        </div>
        
        ${summary.successExperience && summary.successExperience.length > 0 ? `
        <div class="section">
            <div class="section-title">⑥ 【经验做法 / 成功模式】</div>
            <div class="section-content"><ul>${summary.successExperience.filter(e => e && e.trim()).map(e => `<li>${escapeHtml(e)}</li>`).join('')}</ul></div>
        </div>
        ` : ''}
        
        ${summary.suggestions && summary.suggestions.length > 0 ? `
        <div class="section">
            <div class="section-title">⑦ 【对策建议】</div>
            <div class="section-content"><ul>${summary.suggestions.filter(s => { if (!s) return false; const str = typeof s === 'string' ? s : JSON.stringify(s); return str.trim().length > 0; }).map(s => { const str = typeof s === 'string' ? s : JSON.stringify(s); return `<li>${escapeHtml(str)}</li>`; }).join('')}</ul></div>
        </div>
        ` : ''}
        
        <div class="section">
            <div class="section-title">⑧ 【价值意义 / 启示】</div>
            <div class="section-content"><p>${escapeHtml(summary.significance || '启示意义待深化')}</p></div>
        </div>
        
        <div class="footer">
            由 CCTV 央视频音频提取工具生成 | 快照时间: ${timestamp}
        </div>
    </div>
</body>
</html>`;
}

/**
 * 导出PDF
 */
async function handleExportPDF() {
    if (!currentSummary) {
        showMessage('还没有总结内容', 'error');
        return;
    }

    try {
        showMessage('正在生成PDF...', 'info');
        
        // 检查是否已加载 html2pdf
        if (typeof html2pdf === 'undefined') {
            throw new Error('PDF库加载中，请稍候...');
        }

        // 获取自定义标题
        const customTitleInput = document.getElementById('customTitleInput');
        const customTitle = customTitleInput ? customTitleInput.value.trim() : '';

        const timestamp = new Date().toLocaleString('zh-CN');
        const html = generateSnapshotHTML(currentSummary, timestamp, customTitle);
        
        // 创建临时div用于转换
        const element = document.createElement('div');
        element.innerHTML = html;
        const content = element.querySelector('.container');
        
        const opt = {
            margin: 10,
            filename: `AI总结_${new Date().toLocaleDateString('zh-CN')}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
        };
        
        await html2pdf().set(opt).from(content).save();
        showMessage('✓ PDF已导出', 'success');
    } catch (error) {
        console.error('导出PDF失败:', error);
        showMessage('导出PDF失败: ' + error.message, 'error');
    }
}

/**
 * 保存转录文本和总结到归档
 */

/**
 * 保存到归档
 */
async function saveToArchive(text, summary) {
    try {
        const response = await fetch('/api/archive', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: text,
                summary: summary,
                metadata: {
                    url: urlInput.value || 'manual',
                    source: 'transcribe',
                    uuid: currentSessionUUID  // 传递当前会话的 UUID
                }
            })
        });

        if (!response.ok) {
            throw new Error('保存失败');
        }

        const result = await response.json();
        console.log('✓ 已保存到归档，UUID:', currentSessionUUID);
        
        // 更新最近的历史记录，添加 uuid 信息
        if (history.length > 0) {
            const latestHistory = history[0];
            try {
                await fetch(`/api/history/${latestHistory.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        uuid: currentSessionUUID  // 更新历史记录中的 UUID
                    })
                });
                console.log('✓ 已更新历史记录的 UUID');
            } catch (e) {
                console.error('更新历史记录失败:', e);
            }
        }
        
        return result.data;
    } catch (error) {
        console.error('保存归档错误:', error);
    }
}

/**
 * 获取归档统计信息
 */
async function getArchiveStats() {
    try {
        const response = await fetch('/api/archive/stats');

        if (!response.ok) {
            throw new Error('加载失败');
        }

        const result = await response.json();
        console.log('✓ 归档统计:', result.data);
        return result.data;
    } catch (error) {
        console.error('加载统计信息错误:', error);
        return null;
    }
}

/**
 * 创建分享链接并生成微信友好的分享信息
 */
async function createShareLink(folderName, summary) {
    try {
        if (!folderName) {
            showMessage('缺少归档信息，无法分享', 'error');
            return null;
        }

        // 提取分享的标题和描述
        const title = summary?.mainThesis?.substring(0, 50) || 'AI 总结内容';
        const description = summary?.background?.substring(0, 100) || '精心总结的高质量内容，值得一看';

        const response = await fetch('/api/share', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                folderName: folderName,
                title: title,
                description: description
            })
        });

        if (!response.ok) {
            throw new Error('创建分享链接失败');
        }

        const result = await response.json();
        return result.data;
    } catch (error) {
        console.error('创建分享链接错误:', error);
        showMessage('创建分享链接失败: ' + error.message, 'error');
        return null;
    }
}

/**
 * 生成微信分享文本
 */
function generateWeChatShareText(shareLink, summary) {
    const parts = [
        `🎯 ${summary?.mainThesis || '精心总结的内容'}`,
        '',
        '📖 点击链接查看完整总结:',
        shareLink,
        '',
        '💡 核心观点:',
    ];

    if (summary?.problems && summary.problems.length > 0) {
        parts.push('✓ 关键问题: ' + summary.problems.slice(0, 2).join(' | '));
    }

    if (summary?.suggestions && summary.suggestions.length > 0) {
        parts.push('✓ 对策建议: ' + summary.suggestions.slice(0, 2).join(' | '));
    }

    parts.push('');
    parts.push('由 CCTV 央视频音频提取工具生成');

    return parts.join('\n');
}

/**
 * 处理分享总结
 */
async function handleShareSummary() {
    if (!currentSummary || !currentSessionUUID) {
        showMessage('没有可分享的内容', 'error');
        return;
    }

    try {
        // 根据 UUID 查询对应的 folderName
        const archivesResponse = await fetch('/api/archive');
        if (!archivesResponse.ok) {
            showMessage('无法获取归档信息', 'error');
            return;
        }
        
        const archivesData = await archivesResponse.json();
        const archives = archivesData.data || [];
        const matchedArchive = archives.find(a => a.uuid === currentSessionUUID);
        
        if (!matchedArchive || !matchedArchive.folderName) {
            showMessage('内容尚未保存到归档', 'error');
            return;
        }

        // 创建分享链接
        const shareData = await createShareLink(matchedArchive.folderName, currentSummary);
        if (!shareData) return;

        const fullUrl = shareData.fullUrl;
        const weChatText = generateWeChatShareText(fullUrl, currentSummary);

        // 显示分享选项
        showShareDialog(fullUrl, weChatText, matchedArchive.folderName);
    } catch (error) {
        console.error('分享失败:', error);
        showMessage('分享失败: ' + error.message, 'error');
    }
}

/**
 * 显示分享对话框
 */
function showShareDialog(shareUrl, weChatText, folderName) {
    // 创建模态框
    const modal = document.createElement('div');
    modal.className = 'share-modal';
    modal.innerHTML = `
        <div class="share-modal-content">
            <div class="share-modal-header">
                <h3>🎯 分享到微信</h3>
                <button class="close-btn" onclick="this.closest('.share-modal').remove()">✕</button>
            </div>
            <div class="share-modal-body">
                <div class="share-option">
                    <h4>📋 复制分享文本</h4>
                    <p class="share-preview">${weChatText.split('\n').slice(0, 3).join('\n')}</p>
                    <button class="btn btn-small btn-primary" onclick="copyShareText(\`${weChatText.replace(/`/g, '\\`')}\`)">
                        📋 复制分享文本
                    </button>
                </div>

                <div class="share-option">
                    <h4>🔗 复制分享链接</h4>
                    <p style="word-break: break-all; font-size: 12px; color: #666;">${shareUrl}</p>
                    <button class="btn btn-small btn-secondary" onclick="copyToClipboard2(\`${shareUrl}\`)">
                        🔗 复制链接
                    </button>
                </div>

                <div class="share-option">
                    <h4>🌐 在浏览器中打开</h4>
                    <a href="${shareUrl}" target="_blank" class="btn btn-small" style="background: #28a745; color: white; display: inline-block;">
                        🔗 打开链接
                    </a>
                </div>

                <div class="share-option">
                    <h4>💾 导出完整内容</h4>
                    <a href="/api/archive/${folderName}/export?format=text" download class="btn btn-small" style="background: #ffc107; color: white; display: inline-block;">
                        ⬇️ 下载 Markdown
                    </a>
                </div>
            </div>
            <div class="share-modal-footer">
                <p style="font-size: 12px; color: #999;">💡 复制文本后，可直接粘贴到微信、qq 等应用中</p>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // 添加样式
    if (!document.getElementById('shareModalStyles')) {
        const styles = document.createElement('style');
        styles.id = 'shareModalStyles';
        styles.textContent = `
            .share-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                padding: 16px;
            }

            .share-modal-content {
                background: white;
                border-radius: 12px;
                max-width: 500px;
                width: 100%;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
            }

            .share-modal-header {
                padding: 16px;
                border-bottom: 1px solid #eee;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            .share-modal-header h3 {
                margin: 0;
                font-size: 16px;
                color: #34495e;
            }

            .share-modal-body {
                padding: 16px;
            }

            .share-option {
                margin-bottom: 20px;
                padding-bottom: 16px;
                border-bottom: 1px solid #f0f0f0;
            }

            .share-option:last-child {
                border-bottom: none;
                margin-bottom: 0;
                padding-bottom: 0;
            }

            .share-option h4 {
                margin: 0 0 8px 0;
                font-size: 14px;
                color: #34495e;
                font-weight: 600;
            }

            .share-preview {
                background: #f9f9f9;
                padding: 8px 12px;
                border-radius: 4px;
                font-size: 12px;
                color: #666;
                margin: 8px 0;
                max-height: 60px;
                overflow: hidden;
                white-space: pre-wrap;
                word-break: break-word;
            }

            .share-modal-footer {
                padding: 12px 16px;
                background: #f9f9f9;
                border-top: 1px solid #eee;
                text-align: center;
            }

            .btn-secondary {
                background: #e9ecef !important;
                color: #667eea !important;
            }
        `;
        document.head.appendChild(styles);
    }
}

/**
 * 复制分享文本
 */
async function copyShareText(text) {
    try {
        await navigator.clipboard.writeText(text);
        showMessage('✓ 分享文本已复制到剪贴板', 'success');
    } catch (error) {
        showMessage('复制失败: ' + error.message, 'error');
    }
}

/**
 * 复制链接
 */
async function copyToClipboard2(text) {
    try {
        await navigator.clipboard.writeText(text);
        showMessage('✓ 链接已复制到剪贴板', 'success');
    } catch (error) {
        showMessage('复制失败: ' + error.message, 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ CCTV 音频提取工具已加载');
    
    console.log('🔗 初始化 DOM 元素...');
    try {
        initializeDOM();
        console.log('✅ DOM 元素已初始化');
    } catch (e) {
        console.error('❌ DOM 初始化失败:', e);
        alert('页面加载失败，请刷新页面');
        return;
    }
    
    console.log('🔗 初始化事件监听中...');
    try {
        initializeEventListeners();
        console.log('✅ 事件监听器已绑定');
        console.log('  - extractBtn:', extractBtn?.id);
        console.log('  - modeSelect:', modeSelect?.id);
    } catch (e) {
        console.error('❌ 事件初始化失败:', e);
    }
    
    console.log('📚 加载历史记录中...');
    loadHistory();
    
    console.log('🔧 初始化模式...');
    handleModeChange();
    
    console.log('════════════════════════════════════');
    console.log('✨ 应用初始化完成！可以开始使用');
    console.log('════════════════════════════════════');
});
