// src/model/index.ts - 模型层
export interface ModelConfig {
  apiKey?: string;
  baseUrl?: string;
  modelName?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface ModelResponse {
  text: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  metadata?: any;
}

export abstract class BaseModel {
  protected config: ModelConfig;

  constructor(config: ModelConfig) {
    this.config = config;
  }

  abstract generate(prompt: string): Promise<ModelResponse>;
  abstract chat(messages: Array<{role: string, content: string}>): Promise<ModelResponse>;
}

export class MockModel extends BaseModel {
  async generate(prompt: string): Promise<ModelResponse> {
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

  async chat(messages: Array<{role: string, content: string}>): Promise<ModelResponse> {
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

export class OpenAIModel extends BaseModel {
  async generate(prompt: string): Promise<ModelResponse> {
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

      const data = await response.json() as any;

      return {
        text: data.choices[0].text.trim(),
        usage: {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens
        },
        metadata: data
      };
    } catch (error) {
      console.error('OpenAI API call failed:', error);
      throw error;
    }
  }

  async chat(messages: Array<{role: string, content: string}>): Promise<ModelResponse> {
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

      const data = await response.json() as any;

      return {
        text: data.choices[0].message.content.trim(),
        usage: {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens
        },
        metadata: data
      };
    } catch (error) {
      console.error('OpenAI chat API call failed:', error);
      throw error;
    }
  }
}

// 模型工厂
export class ModelFactory {
  static createModel(type: 'mock' | 'openai', config: ModelConfig): BaseModel {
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