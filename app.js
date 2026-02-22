// ==================== 全局配置 ====================
const CONFIG = {
    DB_NAME: 'TextEdgeDB',
    DB_VERSION: 1,
    STORE_NAME: 'content',
    MAX_SIZE: 50 * 1024 * 1024, // 50MB
    TEXT_KEY: 'userText'
};

// ==================== IndexedDB 数据库管理 ====================
class Database {
    constructor() {
        this.db = null;
        this.init();
    }

    // 初始化数据库
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(CONFIG.DB_NAME, CONFIG.DB_VERSION);

            request.onerror = () => {
                console.error('数据库打开失败:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('数据库连接成功');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // 创建对象存储
                if (!db.objectStoreNames.contains(CONFIG.STORE_NAME)) {
                    db.createObjectStore(CONFIG.STORE_NAME);
                    console.log('对象存储创建成功');
                }
            };
        });
    }

    // 保存数据
    async save(text) {
        if (!this.db) {
            await this.init();
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([CONFIG.STORE_NAME], 'readwrite');
            const store = transaction.objectStore(CONFIG.STORE_NAME);
            const request = store.put(text, CONFIG.TEXT_KEY);

            request.onsuccess = () => {
                console.log('数据保存成功');
                resolve(true);
            };

            request.onerror = () => {
                console.error('数据保存失败:', request.error);
                reject(request.error);
            };
        });
    }

    // 读取数据
    async load() {
        if (!this.db) {
            await this.init();
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([CONFIG.STORE_NAME], 'readonly');
            const store = transaction.objectStore(CONFIG.STORE_NAME);
            const request = store.get(CONFIG.TEXT_KEY);

            request.onsuccess = () => {
                const result = request.result !== undefined ? request.result : '';
                console.log('数据加载成功');
                resolve(result);
            };

            request.onerror = () => {
                console.error('数据加载失败:', request.error);
                reject(request.error);
            };
        });
    }

    // 清除数据
    async clear() {
        if (!this.db) {
            await this.init();
        }

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([CONFIG.STORE_NAME], 'readwrite');
            const store = transaction.objectStore(CONFIG.STORE_NAME);
            const request = store.delete(CONFIG.TEXT_KEY);

            request.onsuccess = () => {
                console.log('数据清除成功');
                resolve(true);
            };

            request.onerror = () => {
                console.error('数据清除失败:', request.error);
                reject(request.error);
            };
        });
    }
}

// ==================== 工具函数 ====================
// 计算字节大小
function getByteSize(text) {
    return new TextEncoder().encode(text).length;
}

// 格式化字节大小
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 显示提示消息
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// 复制到剪贴板
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('已复制到剪贴板', 'success');
    } catch (err) {
        console.error('复制失败:', err);
        showToast('复制失败，请手动复制', 'error');
    }
}

// ==================== 主应用类 ====================
class TextEdgeApp {
    constructor() {
        this.db = new Database();
        this.currentText = '';
        this.initElements();
        this.initMarkdown();
        this.bindEvents();
        this.loadSavedData();
    }

    // 初始化DOM元素引用
    initElements() {
        this.textInput = document.getElementById('textInput');
        this.charCount = document.getElementById('charCount');
        this.byteCount = document.getElementById('byteCount');
        this.saveBtn = document.getElementById('saveBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.plaintextView = document.getElementById('plaintextView');
        this.markdownView = document.getElementById('markdownView');
        this.htmlView = document.getElementById('htmlView');
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');
    }

    // 初始化Markdown解析器
    initMarkdown() {
        if (typeof marked !== 'undefined') {
            marked.setOptions({
                breaks: true,
                gfm: true,
                headerIds: false,
                mangle: false
            });
        } else {
            console.error('marked.js 库未加载');
        }
    }

    // 绑定事件监听器
    bindEvents() {
        // 标签页切换
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.closest('.tab-btn')));
        });

        // 文本输入事件
        this.textInput.addEventListener('input', () => this.updateStats());

        // 保存按钮
        this.saveBtn.addEventListener('click', () => this.saveText());

        // 清空按钮
        this.clearBtn.addEventListener('click', () => this.clearText());

        // 复制按钮
        document.getElementById('copyPlaintext').addEventListener('click', () => {
            copyToClipboard(this.currentText);
        });

        document.getElementById('copyMarkdown').addEventListener('click', () => {
            copyToClipboard(this.markdownView.innerHTML);
        });

        document.getElementById('copyHtml').addEventListener('click', () => {
            copyToClipboard(this.htmlView.innerHTML);
        });

        // 键盘快捷键 (Ctrl+S 保存)
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.saveText();
            }
        });
    }

    // 切换标签页
    switchTab(activeBtn) {
        const tabName = activeBtn.dataset.tab;

        // 更新标签按钮状态
        this.tabBtns.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');

        // 更新内容显示
        this.tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.dataset.content === tabName) {
                content.classList.add('active');
            }
        });

        // 切换到对应视图时更新内容
        if (tabName === 'plaintext') {
            this.updatePlaintextView();
        } else if (tabName === 'markdown') {
            this.updateMarkdownView();
        } else if (tabName === 'html') {
            this.updateHtmlView();
        }
    }

    // 更新统计信息
    updateStats() {
        const text = this.textInput.value;
        const chars = text.length;
        const bytes = getByteSize(text);

        this.charCount.textContent = chars.toLocaleString();
        this.byteCount.textContent = formatBytes(bytes);
    }

    // 保存文本
    async saveText() {
        const text = this.textInput.value;
        const byteSize = getByteSize(text);

        // 检查文件大小
        if (byteSize > CONFIG.MAX_SIZE) {
            showToast(`文件大小超过限制 (${formatBytes(CONFIG.MAX_SIZE)})`, 'error');
            return;
        }

        // 添加加载状态
        this.saveBtn.classList.add('loading');
        this.saveBtn.disabled = true;

        try {
            await this.db.save(text);
            this.currentText = text;
            showToast(`保存成功 (${formatBytes(byteSize)})`, 'success');
        } catch (err) {
            console.error('保存失败:', err);
            showToast('保存失败，请重试', 'error');
        } finally {
            this.saveBtn.classList.remove('loading');
            this.saveBtn.disabled = false;
        }
    }

    // 清空文本
    async clearText() {
        if (!confirm('确定要清空所有内容吗？')) {
            return;
        }

        try {
            await this.db.clear();
            this.textInput.value = '';
            this.currentText = '';
            this.updateStats();
            this.updatePlaintextView();
            this.updateMarkdownView();
            this.updateHtmlView();
            showToast('已清空所有内容', 'success');
        } catch (err) {
            console.error('清空失败:', err);
            showToast('清空失败，请重试', 'error');
        }
    }

    // 加载保存的数据
    async loadSavedData() {
        try {
            const text = await this.db.load();
            if (text) {
                this.textInput.value = text;
                this.currentText = text;
                this.updateStats();
                console.log('已加载保存的数据');
            }
        } catch (err) {
            console.error('加载数据失败:', err);
        }
    }

    // 更新纯文本视图
    updatePlaintextView() {
        if (this.currentText) {
            this.plaintextView.textContent = this.currentText;
        } else {
            this.plaintextView.innerHTML = '<div class="empty-state"><p>暂无内容，请先在输入页保存文本</p></div>';
        }
    }

    // 更新Markdown视图
    updateMarkdownView() {
        if (this.currentText) {
            try {
                if (typeof marked !== 'undefined') {
                    const html = marked.parse(this.currentText);
                    // 使用DOMPurify清理HTML
                    const clean = typeof DOMPurify !== 'undefined' 
                        ? DOMPurify.sanitize(html) 
                        : html;
                    this.markdownView.innerHTML = clean;
                } else {
                    this.markdownView.innerHTML = '<div class="empty-state"><p>Markdown解析器未加载</p></div>';
                }
            } catch (err) {
                console.error('Markdown解析失败:', err);
                this.markdownView.innerHTML = '<div class="empty-state"><p>Markdown解析失败</p></div>';
            }
        } else {
            this.markdownView.innerHTML = '<div class="empty-state"><p>暂无内容，请先在输入页保存文本</p></div>';
        }
    }

    // 更新HTML视图
    updateHtmlView() {
        if (this.currentText) {
            try {
                // 使用DOMPurify清理HTML
                const clean = typeof DOMPurify !== 'undefined' 
                    ? DOMPurify.sanitize(this.currentText) 
                    : this.currentText;
                this.htmlView.innerHTML = clean;
            } catch (err) {
                console.error('HTML渲染失败:', err);
                this.htmlView.innerHTML = '<div class="empty-state"><p>HTML渲染失败</p></div>';
            }
        } else {
            this.htmlView.innerHTML = '<div class="empty-state"><p>暂无内容，请先在输入页保存文本</p></div>';
        }
    }
}

// ==================== 应用初始化 ====================
document.addEventListener('DOMContentLoaded', () => {
    // 检查浏览器支持
    if (!window.indexedDB) {
        showToast('您的浏览器不支持IndexedDB，请使用现代浏览器', 'error');
        return;
    }

    // 创建应用实例
    window.app = new TextEdgeApp();
});
