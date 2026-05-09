"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/memory/test.ts - 记忆层测试
const index_1 = require("./index");
async function testMemory() {
    console.log('=== 记忆层测试 ===\n');
    const memory = await index_1.Memory.create({ databasePath: ':memory:', embeddingDim: 64 });
    console.log('1. 插入记忆条目');
    memory.addMemory('我学习了如何实现Agent的记忆层', { topic: 'agent' });
    memory.addMemory('SQLite可以作为轻量级向量数据库使用', { topic: 'sqlite' });
    memory.addMemory('向量搜索可以根据语义相似度检索记忆', { topic: 'search' });
    console.log('\n2. 查询记忆：');
    const results = memory.search('向量数据库');
    results.forEach((item, index) => {
        console.log(`结果 ${index + 1}:`);
        console.log(`  文本: ${item.text}`);
        console.log(`  元数据: ${JSON.stringify(item.metadata)}`);
        console.log(`  创建时间: ${item.createdAt}`);
    });
    console.log('\n3. 获取所有记忆：');
    const all = memory.getAllMemories();
    console.log(`共 ${all.length} 条记忆`);
    memory.close();
    console.log('\n=== 测试完成 ===');
}
testMemory().catch(console.error);
//# sourceMappingURL=test.js.map