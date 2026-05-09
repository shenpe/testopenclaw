"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Memory = exports.SimpleEmbedder = void 0;
// src/memory/index.ts - 记忆层
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const initSqlJs = require('sql.js');
/**
 * 简单文本嵌入器，用于学习演示。
 */
class SimpleEmbedder {
    static createEmbedding(text, dim = 128) {
        const normalized = text
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(Boolean);
        const vector = new Array(dim).fill(0);
        normalized.forEach(token => {
            const tokenHash = token.split('').reduce((sum, c) => sum * 31 + c.charCodeAt(0), 0);
            for (let i = 0; i < dim; i++) {
                vector[i] += Math.sin(tokenHash + i * 0.37) * (1 + ((token.charCodeAt(0) % 7) / 7));
            }
        });
        return SimpleEmbedder.normalize(vector);
    }
    static normalize(vector) {
        const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
        if (magnitude === 0)
            return vector.map(() => 0);
        return vector.map(value => value / magnitude);
    }
}
exports.SimpleEmbedder = SimpleEmbedder;
class Memory {
    constructor(config) {
        this.config = {
            databasePath: config.databasePath || ':memory:',
            embeddingDim: config.embeddingDim || 128,
            persist: config.persist || false
        };
    }
    static async create(config = {}) {
        const memory = new Memory(config);
        await memory.initialize();
        return memory;
    }
    async initialize() {
        const wasmPath = path_1.default.resolve(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
        this.SQL = await initSqlJs({ locateFile: () => wasmPath });
        if (this.config.databasePath && this.config.databasePath !== ':memory:' && fs_1.default.existsSync(this.config.databasePath)) {
            const buffer = fs_1.default.readFileSync(this.config.databasePath);
            this.db = new this.SQL.Database(new Uint8Array(buffer));
        }
        else {
            this.db = new this.SQL.Database();
        }
        this.db.run(`
      CREATE TABLE IF NOT EXISTS memory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        metadata TEXT,
        embedding TEXT NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);
    }
    addMemory(text, metadata = {}) {
        const embedding = SimpleEmbedder.createEmbedding(text, this.config.embeddingDim);
        const createdAt = new Date().toISOString();
        const stmt = this.db.prepare(`
      INSERT INTO memory (text, metadata, embedding, createdAt)
      VALUES (?, ?, ?, ?)
    `);
        stmt.run([text, JSON.stringify(metadata), JSON.stringify(embedding), createdAt]);
        const id = Number(this.db.exec('SELECT last_insert_rowid() AS id;')[0].values[0][0]);
        if (this.config.persist && this.config.databasePath && this.config.databasePath !== ':memory:') {
            this.persist();
        }
        return {
            id,
            text,
            metadata,
            embedding,
            createdAt
        };
    }
    getAllMemories() {
        const result = this.db.exec('SELECT id, text, metadata, embedding, createdAt FROM memory ORDER BY id ASC;');
        if (!result.length)
            return [];
        const columns = result[0].columns;
        return result[0].values.map(row => {
            const rowData = Object.fromEntries(columns.map((column, index) => [column, row[index]]));
            return {
                id: rowData.id,
                text: rowData.text,
                metadata: rowData.metadata ? JSON.parse(rowData.metadata) : {},
                embedding: JSON.parse(rowData.embedding),
                createdAt: rowData.createdAt
            };
        });
    }
    search(query, topK = 5) {
        const queryEmbedding = SimpleEmbedder.createEmbedding(query, this.config.embeddingDim);
        const result = this.db.exec('SELECT id, text, metadata, embedding, createdAt FROM memory;');
        if (!result.length)
            return [];
        const columns = result[0].columns;
        const rows = result[0].values.map(row => {
            const rowData = Object.fromEntries(columns.map((column, index) => [column, row[index]]));
            return {
                id: rowData.id,
                text: rowData.text,
                metadata: rowData.metadata ? JSON.parse(rowData.metadata) : {},
                embedding: JSON.parse(rowData.embedding),
                createdAt: rowData.createdAt
            };
        });
        const scored = rows.map(row => ({
            ...row,
            score: Memory.cosineSimilarity(queryEmbedding, row.embedding)
        }));
        return scored
            .sort((a, b) => b.score - a.score)
            .slice(0, topK)
            .map(({ score, ...record }) => record);
    }
    clear() {
        this.db.run('DELETE FROM memory;');
        if (this.config.persist && this.config.databasePath && this.config.databasePath !== ':memory:') {
            this.persist();
        }
    }
    persist() {
        if (!this.config.persist || !this.config.databasePath || this.config.databasePath === ':memory:') {
            return;
        }
        const data = this.db.export();
        fs_1.default.writeFileSync(this.config.databasePath, Buffer.from(data));
    }
    close() {
        if (this.config.persist) {
            this.persist();
        }
        this.db.close();
    }
    static cosineSimilarity(vecA, vecB) {
        const dot = vecA.reduce((sum, value, index) => sum + value * (vecB[index] || 0), 0);
        const magA = Math.sqrt(vecA.reduce((sum, value) => sum + value * value, 0));
        const magB = Math.sqrt(vecB.reduce((sum, value) => sum + value * value, 0));
        if (magA === 0 || magB === 0)
            return 0;
        return dot / (magA * magB);
    }
}
exports.Memory = Memory;
//# sourceMappingURL=index.js.map