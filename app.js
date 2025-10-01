// 文件管理
const fileManager = {
    // 选择文件夹
    async selectFolder() {
        try {
            const handle = await window.showDirectoryPicker();
            stateManager.setCurrentFolder(handle);
            elements.currentFolder.textContent = handle.name;
            uiManager.showStatus(`已选择文件夹: ${handle.name}`);
            await this.loadFilesFromFolder();
        } catch (err) {
            console.error('选择文件夹失败:', err);
            uiManager.showStatus('选择文件夹被取消', 'error');
        }
    },

    // 从文件夹加载文件
    async loadFilesFromFolder() {
        if (!state.currentFolder) return;
        
        const files = [];
        try {
            for await (const entry of state.currentFolder.values()) {
                if (entry.kind === 'file') {
                    files.push({
                        name: entry.name,
                        handle: entry,
                        isDirectory: false
                    });
                } else if (entry.kind === 'directory') {
                    files.push({
                        name: entry.name,
                        handle: entry,
                        isDirectory: true
                    });
                }
            }
            stateManager.updateFiles(files);
            uiManager.updateFileTree();
            uiManager.showStatus(`已加载 ${files.length} 个文件/文件夹`);
        } catch (err) {
            console.error('加载文件失败:', err);
            uiManager.showStatus('加载文件失败', 'error');
        }
    },

    // 删除文件
    async deleteFile(fileName) {
        if (!confirm(`确定要删除文件 "${fileName}" 吗？`)) return;
        
        try {
            const file = state.files.find(f => f.name === fileName && !f.isDirectory);
            if (file) {
                await file.handle.remove();
                await this.loadFilesFromFolder();
                uiManager.showStatus(`文件 "${fileName}" 已删除`);
            }
        } catch (err) {
            console.error('删除文件失败:', err);
            uiManager.showStatus(`删除文件失败: ${err.message}`, 'error');
        }
    },

    // 保存文件
    async saveFile() {
        if (!state.currentFolder) {
            uiManager.showStatus('请先选择工作文件夹', 'error');
            return;
        }
        
        if (!state.generatedCode) {
            uiManager.showStatus('没有可保存的代码', 'error');
            return;
        }
        
        const fileName = elements.fileNameInput.value.trim();
        if (!fileName) {
            uiManager.showStatus('请输入文件名', 'error');
            elements.fileNameInputContainer.classList.remove('hidden');
            elements.fileNameInput.focus();
            return;
        }
        
        try {
            // 检查文件是否已存在
            let fileHandle;
            try {
                fileHandle = await state.currentFolder.getFileHandle(fileName, { create: false });
                // 文件已存在，询问是否覆盖
                if (!confirm(`文件 "${fileName}" 已存在，是否覆盖？`)) {
                    return;
                }
            } catch (e) {
                // 文件不存在，创建新文件
            }
            
            // 创建或覆盖文件
            fileHandle = await state.currentFolder.getFileHandle(fileName, { create: true });
            const writable = await fileHandle.createWritable();
            await writable.write(state.generatedCode);
            await writable.close();
            
            // 更新文件列表
            await this.loadFilesFromFolder();
            
            // 添加到历史记录
            stateManager.addToHistory(elements.promptInput.value, fileName);
            uiManager.updateHistoryDisplay();
            
            uiManager.showStatus(`文件 "${fileName}" 已保存`);
        } catch (err) {
            console.error('保存文件失败:', err);
            uiManager.showStatus(`保存文件失败: ${err.message}`, 'error');
        }
    }
};

// 事件监听器设置
function setupEventListeners() {
    // 主题切换
    elements.themeToggle.addEventListener('click', () => uiManager.toggleTheme());
    
    // 设置模态框
    elements.settingsBtn.addEventListener('click', () => {
        elements.settingsModal.classList.remove('hidden');
    });
    
    elements.closeSettings.addEventListener('click', () => {
        elements.settingsModal.classList.add('hidden');
    });
    
    elements.saveSettings.addEventListener('click', () => {
        stateManager.updateAiSettings(
            elements.aiProvider.value,
            elements.apiUrl.value,
            elements.apiKey.value,
            elements.modelSelect.value
        );
        elements.settingsModal.classList.add('hidden');
        uiManager.showStatus('设置已保存');
    });
    
    elements.aiProvider.addEventListener('change', () => uiManager.updateProviderSpecificUI());
    
    // 点击模态框外部关闭
    elements.settingsModal.addEventListener('click', (e) => {
        if (e.target === elements.settingsModal) {
            elements.settingsModal.classList.add('hidden');
        }
    });
    
    // 文件夹选择
    elements.folderSelector.addEventListener('click', () => fileManager.selectFolder());
    
    // 生成代码
    elements.generateBtn.addEventListener('click', async () => {
        const prompt = elements.promptInput.value.trim();
        if (!prompt) {
            uiManager.showStatus('请输入编程需求', 'error');
            return;
        }
        await apiManager.generateCode(prompt);
    });
    
    // 清空提示
    elements.clearPrompt.addEventListener('click', () => {
        elements.promptInput.value = '';
        elements.promptInput.focus();
    });
    
    // 保存文件
    elements.saveFileBtn.addEventListener('click', () => fileManager.saveFile());
    
    // 文件类型选择变化时更新文件名
    elements.fileTypeSelect.addEventListener('change', () => {
        const currentName = elements.fileNameInput.value || 'code';
        const ext = elements.fileTypeSelect.value;
        const baseName = currentName.includes('.') ? currentName.split('.').slice(0, -1).join('.') : currentName;
        elements.fileNameInput.value = `${baseName}.${ext}`;
    });
    
    // 刷新文件列表
    elements.refreshFiles.addEventListener('click', () => fileManager.loadFilesFromFolder());
    
    // 清空文件（删除所有文件）
    elements.clearFiles.addEventListener('click', async () => {
        if (!state.currentFolder || state.files.length === 0) return;
        
        if (!confirm(`确定要删除 "${state.currentFolder.name}" 中的所有文件吗？`)) return;
        
        try {
            for (const file of state.files) {
                if (!file.isDirectory) {
                    await file.handle.remove();
                }
            }
            await fileManager.loadFilesFromFolder();
            uiManager.showStatus('所有文件已删除');
        } catch (err) {
            console.error('清空文件失败:', err);
            uiManager.showStatus(`清空文件失败: ${err.message}`, 'error');
        }
    });
    
    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        // Ctrl+Enter 生成代码
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            elements.generateBtn.click();
        }
        
        // Ctrl+S 保存文件
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            if (state.generatedCode) {
                elements.saveFileBtn.click();
            }
        }
    });
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    // 加载保存的设置和历史记录
    stateManager.loadSettings();
    stateManager.loadHistory();
    
    // 初始化UI
    uiManager.init();
    
    // 设置事件监听器
    setupEventListeners();
});
    