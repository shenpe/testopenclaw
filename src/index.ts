// src/index.ts - 主入口文件
import { Agent } from './agent';

const agent = new Agent();

(async () => {
  await agent.run();
})();
