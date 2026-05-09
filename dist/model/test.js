"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/model/test.ts - 模型层测试
const index_1 = require("./index");
async function testModels() {
    console.log('=== 模型层测试 ===\n');
    // 测试Mock模型
    console.log('1. 测试Mock模型：');
    const mockConfig = {};
    const mockModel = index_1.ModelFactory.createModel('mock', mockConfig);
    try {
        const mockResponse = await mockModel.generate('你好，介绍一下自己');
        console.log('Mock响应:', mockResponse.text);
        console.log('Token使用:', mockResponse.usage);
    }
    catch (error) {
        console.error('Mock模型错误:', error);
    }
    console.log('\n2. 测试Mock对话：');
    try {
        const chatResponse = await mockModel.chat([
            { role: 'system', content: '你是一个助手' },
            { role: 'user', content: '今天天气怎么样？' }
        ]);
        console.log('Mock对话响应:', chatResponse.text);
    }
    catch (error) {
        console.error('Mock对话错误:', error);
    }
    // 测试OpenAI模型（如果有API key）
    console.log('\n3. 测试OpenAI模型（需要API key）：');
    const openaiConfig = {
        apiKey: process.env.OPENAI_API_KEY, // 从环境变量获取
        modelName: 'gpt-3.5-turbo',
        temperature: 0.7,
        maxTokens: 100
    };
    if (openaiConfig.apiKey) {
        const openaiModel = index_1.ModelFactory.createModel('openai', openaiConfig);
        try {
            const openaiResponse = await openaiModel.chat([
                { role: 'user', content: '用一句话介绍TypeScript' }
            ]);
            console.log('OpenAI响应:', openaiResponse.text);
            console.log('Token使用:', openaiResponse.usage);
        }
        catch (error) {
            console.error('OpenAI模型错误:', error);
        }
    }
    else {
        console.log('未设置OPENAI_API_KEY环境变量，跳过OpenAI测试');
    }
    console.log('\n=== 测试完成 ===');
}
// 如果直接运行此文件
if (require.main === module) {
    testModels().catch(console.error);
}
//# sourceMappingURL=test.js.map