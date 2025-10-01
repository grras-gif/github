// 全局状态管理
const state = {
    currentFolder: null,
    files: [],
    aiSettings: {
        provider: 'pollinations',
        apiUrl: 'https://text.pollinations.ai/',
        apiKey: '',
        model: 'gpt-3.5-turbo'
    },
    generatedCode: '',
    history: []
};

// DOM元素引用
const elements = {
    themeToggle: document.getElementById('theme-toggle'),
    settingsBtn: document.getElementById('settings-btn'),
    settingsModal: document.getElementById('settings-modal'),
    closeSettings: document.getElementById('close-settings'),
    saveSettings: document.getElementById('save-settings'),
    aiProvider: document.getElementById('ai-provider'),
    apiUrl: document.getElementById('api-url'),
    apiKey: document.getElementById('api-key'),
    modelSelect: document.getElementById('model-select'),
    apiUrlContainer: document.getElementById('api-url-container'),
    apiKeyContainer: document.getElementById('api-key-container'),
    modelSelectContainer: document.getElementById('model-select-container'),
    folderSelector: document.getElementById('folder-selector'),
    currentFolder: document.getElementById('current-folder'),
    promptInput: document.getElementById('prompt-input'),
    generateBtn: document.getElementById('generate-btn'),
    clearPrompt: document.getElementById('clear-prompt'),
    resultContainer: document.getElementById('result-container'),
    loadingIndicator: document.getElementById('loading-indicator'),
    emptyResult: document.getElementById('empty-result'),
    resultCode: document.getElementById('result-code'),
    errorMessage: document.getElementById('error-message'),
    errorText: document.getElementById('error-text'),
    saveFileBtn: document.getElementById('save-file-btn'),
    fileNameInput: document.getElementById('file-name-input'),
    fileNameInputContainer: document.getElementById('fileNameInputContainer'),
    fileTypeSelect: document.getElementById('file-type-select'),
    fileTree: document.getElementById('file-tree'),
    refreshFiles: document.getElementById('refresh-files'),
    clearFiles: document.getElementById('clear-files'),
    historyList: document.getElementById('history-list'),
    statusIndicator: document.getElementById('status-indicator')
};

// 状态操作函数
const stateManager = {
    // 加载保存的设置
    loadSettings() {
        const savedSettings = localStorage.getItem('aiProgrammingToolSettings');
        if (savedSettings) {
            state.aiSettings = JSON.parse(savedSettings);
        }
    },

    // 保存设置
    saveSettings() {
        localStorage.setItem('aiProgrammingToolSettings', JSON.stringify(state.aiSettings));
    },

    // 加载历史记录
    loadHistory() {
        const savedHistory = localStorage.getItem('aiProgrammingToolHistory');
        if (savedHistory) {
            state.history = JSON.parse(savedHistory);
        }
    },

    // 保存历史记录
    saveHistory() {
        localStorage.setItem('aiProgrammingToolHistory', JSON.stringify(state.history));
    },

    // 添加历史记录
    addToHistory(prompt, fileName) {
        const historyItem = {
            id: Date.now(),
            prompt: prompt.substring(0, 50) + (prompt.length > 50 ? '...' : ''),
            fullPrompt: prompt,
            fileName: fileName,
            timestamp: new Date()
        };
        
        state.history.unshift(historyItem);
        
        // 限制历史记录数量
        if (state.history.length > 20) {
            state.history = state.history.slice(0, 20);
        }
        
        this.saveHistory();
    },

    // 更新AI设置
    updateAiSettings(provider, apiUrl, apiKey, model) {
        state.aiSettings.provider = provider;
        state.aiSettings.apiUrl = apiUrl;
        state.aiSettings.apiKey = apiKey;
        state.aiSettings.model = model;
        this.saveSettings();
    },

    // 设置当前文件夹
    setCurrentFolder(folder) {
        state.currentFolder = folder;
    },

    // 更新文件列表
    updateFiles(files) {
        state.files = files;
    },

    // 设置生成的代码
    setGeneratedCode(code) {
        state.generatedCode = code;
    }
};
    