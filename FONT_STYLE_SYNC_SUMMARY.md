# 导出图片字体及Markdown样式同步总结

## 问题描述
用户反馈导出图片中的字体、md样式与网页上的DOM渲染不一致。

## 解决方案
已将 `generateSnapshotContent()` 函数中的所有样式与网页CSS保持一致。

### 核心改动

#### 1. **系统字体统一**
```javascript
const fontFamily = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif";
```
- 与 CSS 文件中的 `body` 字体完全相同
- 所有导出元素都应用了该字体family

#### 2. **颜色标准化**
| 属性 | 旧值 | 新值 | CSS变量 |
|------|------|------|--------|
| 文本颜色 | #333 | #34495e | var(--text-dark) |
| 次要文本 | #888 | #7f8c8d | var(--text-light) |
| 标题色 | #1a1a1a | #2c3e50 | var(--text-dark) |

#### 3. **间距和尺寸优化**
| 元素 | 改动 | 值 |
|------|------|-----|
| Section 边距 | margin-bottom | 24px |
| Section 内边距 | padding | 16px |
| 边框半径 | border-radius | 8px |
| 左边框 | border-left | 4px |
| 行高(段落) | line-height | 1.8 |
| 行高(列表) | line-height | 1.6 |
| 列表项边距 | padding-left | 24px |

#### 4. **字体大小(px转换参考)**
- 标题 h1: 28px (与CSS中 1.75rem 相近)
- 章节标题 h2: 16px
- 内容段落: 15px (与CSS中 0.95rem 相近)
- 时间戳: 14px

### 样式对象统一
创建了 `styles` 对象来集中管理所有导出样式：

```javascript
const styles = {
    containerStyle: `font-family: ${fontFamily}; background: white;`,
    headerStyle: `text-align: center; margin-bottom: 40px; padding-bottom: 25px; border-bottom: 3px solid #667eea; position: relative;`,
    titleStyle: `font-size: 28px; font-weight: 700; color: #2c3e50; margin: 0 0 12px 0; letter-spacing: 0.5px; font-family: ${fontFamily};`,
    timestampStyle: `color: #7f8c8d; font-size: 14px; margin: 0; letter-spacing: 0.3px; font-family: ${fontFamily};`,
    sectionStyle: `margin-bottom: 24px; padding: 16px; border-radius: 8px; font-family: ${fontFamily};`,
    sectionTitleStyle: `font-size: 16px; font-weight: 700; color: #2c3e50; margin: 0 0 12px 0; display: flex; align-items: center; font-family: ${fontFamily};`,
    paragraphStyle: `color: #34495e; line-height: 1.8; margin: 0; font-size: 15px; font-family: ${fontFamily};`,
    listItemStyle: `margin-bottom: 10px; line-height: 1.6; padding-left: 8px; color: #34495e; font-size: 15px; font-family: ${fontFamily};`
};
```

### 受影响的导出功能
1. ✅ **导出图片** (`handleSaveSnapshot`) - 使用 html2canvas
2. ✅ **导出PDF** (`handleExportPDF`) - 使用 html2pdf

## 验证清单
- ✅ 语法检查通过
- ✅ 所有8层结构样式更新
  - ① 主旨论点
  - ② 背景/现状
  - ③ 存在的问题
  - ④ 原因分析
  - ⑤ 影响/后果
  - ⑥ 经验做法
  - ⑦ 对策建议
  - ⑧ 价值意义/启示
- ✅ 字体、颜色、间距与网页DOM一致

## 用户体验改进
导出的图片和PDF现在：
- 📝 使用与网页相同的系统字体
- 🎨 颜色与网页设计保持一致
- 📐 间距和排版与网页对齐
- ✨ 视觉风格统一，专业感提升
