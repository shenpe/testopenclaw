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
export declare abstract class BaseModel {
    protected config: ModelConfig;
    constructor(config: ModelConfig);
    abstract generate(prompt: string): Promise<ModelResponse>;
    abstract chat(messages: Array<{
        role: string;
        content: string;
    }>): Promise<ModelResponse>;
}
export declare class MockModel extends BaseModel {
    generate(prompt: string): Promise<ModelResponse>;
    chat(messages: Array<{
        role: string;
        content: string;
    }>): Promise<ModelResponse>;
}
export declare class OpenAIModel extends BaseModel {
    generate(prompt: string): Promise<ModelResponse>;
    chat(messages: Array<{
        role: string;
        content: string;
    }>): Promise<ModelResponse>;
}
export declare class ModelFactory {
    static createModel(type: 'mock' | 'openai', config: ModelConfig): BaseModel;
}
//# sourceMappingURL=index.d.ts.map