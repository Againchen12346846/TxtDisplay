# TextEdgeTST - 多格式文本查看器

一个现代化的静态网页工具，支持用户输入文本后以三种格式（纯文本、Markdown、HTML）进行预览展示，数据临时存储在浏览器本地。

## ✨ 核心功能

### 📝 四大标签页

1. **输入标签页** - 文本输入区域，支持粘贴任意文本内容
2. **纯文本标签页** - 原样显示输入内容，不进行任何格式转换
3. **Markdown标签页** - 对输入内容进行Markdown语法解析后展示渲染结果
4. **HTML标签页** - 按照HTML语法解析并安全渲染输入内容

### 🔧 核心特性

- **大容量存储**：支持最大50MB文本数据存储
- **数据持久化**：使用IndexedDB技术，页面刷新后数据仍然保留
- **安全渲染**：HTML视图使用DOMPurify过滤危险标签，防止XSS攻击
- **现代UI设计**：采用玻璃拟态风格，流畅的交互动画
- **响应式布局**：完美适配桌面端和移动端设备

## 🛠️ 技术栈

| 技术 | 用途 | 版本/来源 |
|------|------|-----------|
| HTML5 | 页面结构 | 原生 |
| CSS3 | 样式与布局 | 原生 |
| JavaScript (ES6+) | 核心逻辑 | 原生 |
| IndexedDB | 大容量数据存储 | 浏览器原生API |
| marked.js | Markdown解析 | CDN |
| DOMPurify | HTML安全清理 | CDN |

## 📦 项目结构

```
TextEdgeTST/
├── index.html      # 主页面文件
├── style.css       # 样式文件
├── app.js          # 核心逻辑文件
└── README.md       # 项目文档
```

## 🚀 使用方法

### 快速开始

1. 下载项目文件到本地
2. 直接用浏览器打开 `index.html` 文件
3. 无需服务器或构建工具，即可使用

### 操作流程

1. **输入文本**：在"输入"标签页的文本框中粘贴或输入文本内容
2. **保存数据**：点击"保存"按钮，将文本存储到浏览器缓存
3. **查看预览**：
   - 点击"纯文本"标签页查看原始文本
   - 点击"Markdown"标签页查看Markdown渲染效果
   - 点击"HTML"标签页查看HTML渲染效果

## 🔒 技术实现细节

### 数据存储方案

**为什么选择IndexedDB？**

- **容量优势**：localStorage通常限制在5MB左右，无法满足50MB需求
- **性能优越**：IndexedDB是异步API，不会阻塞主线程
- **浏览器支持**：现代浏览器广泛支持IndexedDB

**数据库设计**：

```javascript
数据库名称: TextEdgeDB
版本号: 1
对象存储: content
  - key: 'userText' (主键)
  - value: 文本内容字符串
```

### Markdown解析配置

使用marked.js库，配置以下选项：

```javascript
{
  breaks: true,        // 支持GitHub风格的换行
  gfm: true,          // 启用GitHub风格Markdown
  headerIds: false,   // 禁用自动生成的header ID
  mangle: false       // 禁用邮箱混淆
}
```

### HTML安全渲染

为防止XSS攻击，HTML视图采用DOMPurify进行安全清理：

```javascript
// 清理HTML，移除危险标签和属性
const clean = DOMPurify.sanitize(userInput);
```

### 标签页切换实现

采用纯CSS + JavaScript实现，无框架依赖：

```javascript
// 通过data属性标记当前激活标签
data-active-tab="input"

// CSS控制显示/隐藏
.tab-content { display: none; }
.tab-content.active { display: block; }
```

## ⚠️ 注意事项

### 文件大小限制

- **最大支持**：50MB（52,428,800字节）
- **检测机制**：保存前使用`TextEncoder`计算字节大小
- **超限提示**：超过限制时弹出错误提示，拒绝保存

### 浏览器兼容性

**推荐浏览器**：
- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

**不支持**：IE浏览器（不支持IndexedDB和ES6+）

### 数据安全

- 所有数据仅存储在用户浏览器本地
- 不会上传到任何服务器
- 清除浏览器数据会导致存储内容丢失

### 性能优化

- **大文件处理**：使用Web Worker处理大文本解析（可选）
- **延迟加载**：仅在切换到对应标签时进行解析
- **内存管理**：及时清理不需要的DOM元素

### 常见问题

**Q: 页面刷新后数据会丢失吗？**  
A: 不会。IndexedDB数据持久化存储在浏览器中，除非手动清除浏览器数据。

**Q: 如何清除已保存的数据？**  
A: 可以在浏览器开发者工具中清除IndexedDB数据库，或在输入框中清空文本后重新保存。

**Q: HTML视图为什么不能显示某些标签？**  
A: 为安全考虑，DOMPurify会移除`<script>`、`<iframe>`等危险标签。

**Q: 支持哪些Markdown语法？**  
A: 支持GitHub风格Markdown（GFM），包括表格、任务列表、删除线等扩展语法。

## 📄 开源协议

本项目采用 MIT 协议开源。

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

---

**Made with ❤️ for text processing enthusiasts**
