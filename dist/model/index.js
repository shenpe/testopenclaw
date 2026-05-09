"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModelFactory = exports.OpenAIModel = exports.MockModel = exports.BaseModel = void 0;
class BaseModel {
    constructor(config) {
        this.config = config;
    }
}
exports.BaseModel = BaseModel;
class MockModel extends BaseModel {
    async generate(prompt) {
        // 模拟生成响应
        console.log(`MockModel generating for prompt: ${prompt.substring(0, 50)}...`);
        // 简单的模拟延迟
        await new Promise(resolve => setTimeout(resolve, 100));
        return {
            text: `这是对"${prompt}"的模拟响应。模型层正在学习中！`,
            usage: {
                promptTokens: prompt.length,
                completionTokens: 20,
                totalTokens: prompt.length + 20
            }
        };
    }
    async chat(messages) {
        const lastMessage = messages[messages.length - 1];
        console.log(`MockModel chatting with ${messages.length} messages, last: ${lastMessage.content.substring(0, 50)}...`);
        await new Promise(resolve => setTimeout(resolve, 100));
        return {
            text: `模拟对话响应：收到你的消息"${lastMessage.content}"`,
            usage: {
                promptTokens: messages.reduce((sum, msg) => sum + msg.content.length, 0),
                completionTokens: 15,
                totalTokens: messages.reduce((sum, msg) => sum + msg.content.length, 0) + 15
            }
        };
    }
}
exports.MockModel = MockModel;
class OpenAIModel extends BaseModel {
    async generate(prompt) {
        if (!this.config.apiKey) {
            throw new Error('OpenAI API key is required');
        }
        try {
            const response = await fetch('https://api.openai.com/v1/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.modelName || 'text-davinci-003',
                    prompt: prompt,
                    max_tokens: this.config.maxTokens || 100,
                    temperature: this.config.temperature || 0.7
                })
            });
            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }
            const data = await response.json();
            return {
                text: data.choices[0].text.trim(),
                usage: {
                    promptTokens: data.usage.prompt_tokens,
                    completionTokens: data.usage.completion_tokens,
                    totalTokens: data.usage.total_tokens
                },
                metadata: data
            };
        }
        catch (error) {
            console.error('OpenAI API call failed:', error);
            throw error;
        }
    }
    async chat(messages) {
        if (!this.config.apiKey) {
            throw new Error('OpenAI API key is required');
        }
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.modelName || 'gpt-3.5-turbo',
                    messages: messages,
                    max_tokens: this.config.maxTokens || 100,
                    temperature: this.config.temperature || 0.7
                })
            });
            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }
            const data = await response.json();
            return {
                text: data.choices[0].message.content.trim(),
                usage: {
                    promptTokens: data.usage.prompt_tokens,
                    completionTokens: data.usage.completion_tokens,
                    totalTokens: data.usage.total_tokens
                },
                metadata: data
            };
        }
        catch (error) {
            console.error('OpenAI chat API call failed:', error);
            throw error;
        }
    }
}
exports.OpenAIModel = OpenAIModel;
// 模型工厂
class ModelFactory {
    static createModel(type, config) {
        switch (type) {
            case 'mock':
                return new MockModel(config);
            case 'openai':
                return new OpenAIModel(config);
            default:
                throw new Error(`Unknown model type: ${type}`);
        }
    }
}
exports.ModelFactory = ModelFactory;
//# sourceMappingURL=index.js.map