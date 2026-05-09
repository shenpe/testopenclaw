// src/memory/index.ts - 记忆层
import fs from 'fs';
import path from 'path';

const initSqlJs: any = require('sql.js');

type SqlJsDatabase = any;
type SqlJsStatic = any;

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
export class SimpleEmbedder {
  static createEmbedding(text: string, dim = 128): number[] {
    const normalized = text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    const vector = new Array<number>(dim).fill(0);

    normalized.forEach(token => {
      const tokenHash = token.split('').reduce((sum, c) => sum * 31 + c.charCodeAt(0), 0);
      for (let i = 0; i < dim; i++) {
        vector[i] += Math.sin(tokenHash + i * 0.37) * (1 + ((token.charCodeAt(0) % 7) / 7));
      }
    });

    return SimpleEmbedder.normalize(vector);
  }

  static normalize(vector: number[]): number[] {
    const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
    if (magnitude === 0) return vector.map(() => 0);
    return vector.map(value => value / magnitude);
  }
}

export class Memory {
  private db!: SqlJsDatabase;
  private SQL!: SqlJsStatic;
  private config: MemoryConfig;

  private constructor(config: MemoryConfig) {
    this.config = {
      databasePath: config.databasePath || ':memory:',
      embeddingDim: config.embeddingDim || 128,
      persist: config.persist || false
    };
  }

  static async create(config: MemoryConfig = {}): Promise<Memory> {
    const memory = new Memory(config);
    await memory.initialize();
    return memory;
  }

  private async initialize() {
    const wasmPath = path.resolve(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
    this.SQL = await initSqlJs({ locateFile: () => wasmPath });

    if (this.config.databasePath && this.config.databasePath !== ':memory:' && fs.existsSync(this.config.databasePath)) {
      const buffer = fs.readFileSync(this.config.databasePath);
      this.db = new this.SQL.Database(new Uint8Array(buffer));
    } else {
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

  addMemory(text: string, metadata: Record<string, any> = {}): MemoryRecord {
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

  getAllMemories(): MemoryRecord[] {
    const result = this.db.exec('SELECT id, text, metadata, embedding, createdAt FROM memory ORDER BY id ASC;');
    if (!result.length) return [];

    const columns = result[0].columns as string[];
    return (result[0].values as any[]).map(row => {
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

  search(query: string, topK = 5): MemoryRecord[] {
    const queryEmbedding = SimpleEmbedder.createEmbedding(query, this.config.embeddingDim);
    const result = this.db.exec('SELECT id, text, metadata, embedding, createdAt FROM memory;');
    if (!result.length) return [];

    const columns = result[0].columns as string[];
    const rows = (result[0].values as any[]).map(row => {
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

  clear(): void {
    this.db.run('DELETE FROM memory;');
    if (this.config.persist && this.config.databasePath && this.config.databasePath !== ':memory:') {
      this.persist();
    }
  }

  persist(): void {
    if (!this.config.persist || !this.config.databasePath || this.config.databasePath === ':memory:') {
      return;
    }

    const data = this.db.export();
    fs.writeFileSync(this.config.databasePath, Buffer.from(data));
  }

  close(): void {
    if (this.config.persist) {
      this.persist();
    }
    this.db.close();
  }

  private static cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dot = vecA.reduce((sum, value, index) => sum + value * (vecB[index] || 0), 0);
    const magA = Math.sqrt(vecA.reduce((sum, value) => sum + value * value, 0));
    const magB = Math.sqrt(vecB.reduce((sum, value) => sum + value * value, 0));
    if (magA === 0 || magB === 0) return 0;
    return dot / (magA * magB);
  }
}
