// API调用管理
const apiManager = {
    // 生成代码
    async generateCode(prompt) {
        uiManager.showLoading();
        
        try {
            let response, code;
            
            switch(state.aiSettings.provider) {
                case 'pollinations':
                    // Pollinations API调用
                    const encodedPrompt = encodeURIComponent(`请生成满足以下需求的代码：${prompt}\n只返回代码，不要任何解释和说明。`);
                    const pollinationsUrl = `${state.aiSettings.apiUrl}${encodedPrompt}`;
                    
                    response = await fetch(pollinationsUrl);
                    
                    if (!response.ok) {
                        throw new Error(`API请求失败: ${response.statusText}`);
                    }
                    
                    code = await response.text();
                    break;
                    
                case 'openai':
                    // OpenAI API调用
                    response = await fetch(state.aiSettings.apiUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${state.aiSettings.apiKey}`
                        },
                        body: JSON.stringify({
                            model: state.aiSettings.model,
                            messages: [
                                {
                                    role: "system",
                                    content: "你是一个专业的编程助手，只返回代码，不要任何解释和说明。"
                                },
                                {
                                    role: "user",
                                    content: `请生成满足以下需求的代码：${prompt}`
                                }
                            ]
                        })
                    });
                    
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error?.message || `API请求失败: ${response.statusText}`);
                    }
                    
                    const openaiData = await response.json();
                    code = openaiData.choices[0].message.content;
                    break;
                    
                case 'anthropic':
                    // Anthropic API调用
                    response = await fetch(state.aiSettings.apiUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'x-api-key': state.aiSettings.apiKey,
                            'anthropic-version': '2023-06-01'
                        },
                        body: JSON.stringify({
                            model: state.aiSettings.model,
                            messages: [
                                {
                                    role: "user",
                                    content: `请生成满足以下需求的代码：${prompt}\n只返回代码，不要任何解释和说明。`
                                }
                            ],
                            max_tokens: 4000
                        })
                    });
                    
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.error?.message || `API请求失败: ${response.statusText}`);
                    }
                    
                    const anthropicData = await response.json();
                    code = anthropicData.content[0].text;
                    break;
                    
                case 'custom':
                    // 自定义API调用 - 假设返回格式与OpenAI相似
                    response = await fetch(state.aiSettings.apiUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            ...(state.aiSettings.apiKey ? { 'Authorization': `Bearer ${state.aiSettings.apiKey}` } : {})
                        },
                        body: JSON.stringify({
                            model: state.aiSettings.model,
                            prompt: `请生成满足以下需求的代码：${prompt}\n只返回代码，不要任何解释和说明。`
                        })
                    });
                    
                    if (!response.ok) {
                        throw new Error(`API请求失败: ${response.statusText}`);
                    }
                    
                    const customData = await response.json();
                    code = customData.choices?.[0]?.text || customData.content || JSON.stringify(customData);
                    break;
            }
            
            // 清理代码（移除可能的代码块标记）
            code = code.replace(/```[a-z]*\n?/g, '').replace(/```/g, '').trim();
            
            stateManager.setGeneratedCode(code);
            uiManager.showResult(code);
            uiManager.suggestFileName(prompt);
            uiManager.showStatus('代码生成成功');
            
            return code;
        } catch (err) {
            console.error('生成代码失败:', err);
            uiManager.showError(`生成代码失败: ${err.message}`);
            uiManager.showStatus(`生成代码失败: ${err.message}`, 'error');
            throw err;
        }
    }
};
    