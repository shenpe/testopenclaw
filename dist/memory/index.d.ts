export interface MemoryConfig {
    databasePath?: string;
    embeddingDim?: number;
    persist?: boolean;
}
export interface MemoryRecord {
    id: number;
    text: string;
    metadata: Record<string, any>;
    embedding: number[];
    createdAt: string;
}
/**
 * 简单文本嵌入器，用于学习演示。
 */
export declare class SimpleEmbedder {
    static createEmbedding(text: string, dim?: number): number[];
    static normalize(vector: number[]): number[];
}
export declare class Memory {
    private db;
    private SQL;
    private config;
    private constructor();
    static create(config?: MemoryConfig): Promise<Memory>;
    private initialize;
    addMemory(text: string, metadata?: Record<string, any>): MemoryRecord;
    getAllMemories(): MemoryRecord[];
    search(query: string, topK?: number): MemoryRecord[];
    clear(): void;
    persist(): void;
    close(): void;
    private static cosineSimilarity;
}
//# sourceMappingURL=index.d.ts.map