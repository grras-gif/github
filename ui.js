// UI操作函数
const uiManager = {
    // 初始化UI
    init() {
        this.updateSettingsUI();
        this.updateFileTree();
        this.updateHistoryDisplay();
        this.checkTheme();
    },

    // 更新设置UI
    updateSettingsUI() {
        elements.aiProvider.value = state.aiSettings.provider;
        elements.apiUrl.value = state.aiSettings.apiUrl;
        elements.apiKey.value = state.aiSettings.apiKey;
        elements.modelSelect.value = state.aiSettings.model;
        
        this.updateProviderSpecificUI();
    },

    // 更新提供商特定的UI元素
    updateProviderSpecificUI() {
        const provider = state.aiSettings.provider;
        
        switch(provider) {
            case 'pollinations':
                elements.apiUrlContainer.classList.remove('hidden');
                elements.apiKeyContainer.classList.add('hidden');
                elements.modelSelectContainer.classList.add('hidden');
                elements.apiUrl.value = 'https://text.pollinations.ai/';
                break;
            case 'openai':
                elements.apiUrlContainer.classList.remove('hidden');
                elements.apiKeyContainer.classList.remove('hidden');
                elements.modelSelectContainer.classList.remove('hidden');
                elements.apiUrl.value = 'https://api.openai.com/v1/chat/completions';
                elements.modelSelect.innerHTML = `
                    <option value="gpt-4">GPT-4</option>
                    <option value="gpt-3.5-turbo" selected>GPT-3.5 Turbo</option>
                `;
                break;
            case 'anthropic':
                elements.apiUrlContainer.classList.remove('hidden');
                elements.apiKeyContainer.classList.remove('hidden');
                elements.modelSelectContainer.classList.remove('hidden');
                elements.apiUrl.value = 'https://api.anthropic.com/v1/messages';
                elements.modelSelect.innerHTML = `
                    <option value="claude-3-opus-20240229">Claude 3 Opus</option>
                    <option value="claude-3-sonnet-20240229" selected>Claude 3 Sonnet</option>
                    <option value="claude-3-haiku-20240307">Claude 3 Haiku</option>
                `;
                break;
            case 'custom':
                elements.apiUrlContainer.classList.remove('hidden');
                elements.apiKeyContainer.classList.remove('hidden');
                elements.modelSelectContainer.classList.remove('hidden');
                break;
        }
    },

    // 更新历史记录显示
    updateHistoryDisplay() {
        if (state.history.length === 0) {
            elements.historyList.innerHTML = `
                <div class="text-gray-500 dark:text-gray-400 text-center py-4 text-sm">
                    暂无生成记录
                </div>
            `;
            return;
        }
        
        elements.historyList.innerHTML = state.history.map(item => `
            <div class="file-tree-item cursor-pointer" data-id="${item.id}">
                <i class="fa fa-history text-gray-500"></i>
                <div class="flex-1 min-w-0">
                    <div class="truncate text-sm">${item.prompt}</div>
                    ${item.fileName ? `<div class="truncate text-xs text-gray-500 dark:text-gray-400">${item.fileName}</div>` : ''}
                </div>
            </div>
        `).join('');
        
        // 添加历史记录点击事件
        document.querySelectorAll('#history-list .file-tree-item').forEach(el => {
            el.addEventListener('click', () => {
                const id = parseInt(el.dataset.id);
                const item = state.history.find(h => h.id === id);
                if (item) {
                    elements.promptInput.value = item.fullPrompt;
                }
            });
        });
    },

    // 检查主题设置
    checkTheme() {
        if (localStorage.getItem('theme') === 'dark' || 
            (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    },

    // 切换主题
    toggleTheme() {
        if (document.documentElement.classList.contains('dark')) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    },

    // 更新文件树
    updateFileTree() {
        if (!state.currentFolder) {
            elements.fileTree.innerHTML = `
                <div class="text-gray-500 dark:text-gray-400 text-center py-8">
                    <i class="fa fa-folder-open-o text-4xl mb-2 opacity-50"></i>
                    <p>选择工作文件夹开始</p>
                </div>
            `;
            return;
        }
        
        if (state.files.length === 0) {
            elements.fileTree.innerHTML = `
                <div class="text-gray-500 dark:text-gray-400 text-center py-8">
                    <p>文件夹为空</p>
                </div>
            `;
            return;
        }
        
        elements.fileTree.innerHTML = state.files.map(file => `
            <div class="file-tree-item" data-name="${file.name}">
                <i class="fa ${file.isDirectory ? 'fa-folder' : 'fa-file-code-o'} ${file.isDirectory ? 'text-yellow-500' : 'text-primary'}"></i>
                <span class="truncate">${file.name}</span>
                ${!file.isDirectory ? `
                    <button class="ml-auto text-gray-400 hover:text-red-500 delete-file" data-name="${file.name}">
                        <i class="fa fa-trash-o"></i>
                    </button>
                ` : ''}
            </div>
        `).join('');
        
        // 添加删除文件事件
        document.querySelectorAll('.delete-file').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const fileName = e.currentTarget.dataset.name;
                await fileManager.deleteFile(fileName);
            });
        });
    },

    // 建议文件名
    suggestFileName(prompt) {
        // 简单的文件名建议逻辑
        let fileName = 'code';
        const fileType = elements.fileTypeSelect.value;
        
        // 根据提示内容提取关键词
        const keywords = prompt.match(/\b(html|css|js|javascript|python|java|cpp|c\+\+|text|txt)\b/gi);
        if (keywords && keywords.length > 0) {
            const ext = keywords[0].toLowerCase().replace('c++', 'cpp').replace('javascript', 'js');
            elements.fileTypeSelect.value = ext;
            fileName = 'script';
        }
        
        elements.fileNameInput.value = `${fileName}.${fileType}`;
    },

    // 显示加载状态
    showLoading() {
        elements.emptyResult.classList.add('hidden');
        elements.resultCode.classList.add('hidden');
        elements.errorMessage.classList.add('hidden');
        elements.loadingIndicator.classList.remove('hidden');
    },

    // 显示结果
    showResult(code) {
        elements.loadingIndicator.classList.add('hidden');
        elements.emptyResult.classList.add('hidden');
        elements.errorMessage.classList.add('hidden');
        elements.resultCode.classList.remove('hidden');
        elements.resultCode.textContent = code;
        elements.fileNameInputContainer.classList.remove('hidden');
    },

    // 显示错误
    showError(message) {
        elements.loadingIndicator.classList.add('hidden');
        elements.emptyResult.classList.add('hidden');
        elements.resultCode.classList.add('hidden');
        elements.errorMessage.classList.remove('hidden');
        elements.errorText.textContent = message;
    },

    // 显示状态消息
    showStatus(message, type = 'info') {
        elements.statusIndicator.textContent = message;
        elements.statusIndicator.className = type === 'error' ? 'text-red-500' : 'text-gray-500 dark:text-gray-400';
        
        // 3秒后恢复默认状态
        setTimeout(() => {
            elements.statusIndicator.textContent = '就绪';
            elements.statusIndicator.className = 'text-gray-500 dark:text-gray-400';
        }, 3000);
    }
};
    