// 测试 URL 验证逻辑

const testUrl = 'https://dh5wswx02.v.cntv.cn/asp/h5e/hls/main/0303000a/3/default/794c24941ced49178a08191159ee7436/main.m3u8?maxbr=2048&contentid=15120519184043';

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

console.log('═══════════════════════════════════════════════════════');
console.log('URL 验证测试');
console.log('═══════════════════════════════════════════════════════');
console.log('');
console.log('测试 URL:');
console.log(testUrl);
console.log('');

// 测试 URL 对象
console.log('✓ URL 对象创建成功:');
try {
    const urlObj = new URL(testUrl);
    console.log('  - href:', urlObj.href);
    console.log('  - hostname:', urlObj.hostname);
    console.log('  - pathname:', urlObj.pathname);
    console.log('  - search:', urlObj.search);
} catch (e) {
    console.log('  ✗ 错误:', e.message);
}

console.log('');
console.log('✓ 关键词检查:');
const lowerUrl = testUrl.toLowerCase();
console.log('  - 包含 "cctv":', lowerUrl.includes('cctv') ? '✓ 是' : '✗ 否');
console.log('  - 包含 "央视":', lowerUrl.includes('央视') ? '✓ 是' : '✗ 否');
console.log('  - 包含 "cntv":', lowerUrl.includes('cntv') ? '✓ 是' : '✗ 否');
console.log('  - 包含 ".m3u8":', lowerUrl.includes('.m3u8') ? '✓ 是' : '✗ 否');
console.log('  - 包含 ".mp4":', lowerUrl.includes('.mp4') ? '✓ 是' : '✗ 否');

console.log('');
console.log('═══════════════════════════════════════════════════════');
console.log('验证结果:', isValidUrl(testUrl) ? '✅ 通过' : '❌ 失败');
console.log('═══════════════════════════════════════════════════════');
