"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/planning/test.ts - 规划层测试
const index_1 = require("./index");
async function testPlanning() {
    console.log('=== 规划层测试 ===\n');
    const planning = new index_1.Planning({
        strategy: 'balanced',
        enableReflection: true,
        maxSteps: 10
    });
    // 测试1: 使用规则引擎生成简单目标的规划
    console.log('1. 使用规则引擎生成简单目标的规划：');
    const simplePlan = await planning.generatePlan('完成一个TypeScript项目');
    console.log(`\n规划ID: ${simplePlan.id}`);
    console.log(`目标: ${simplePlan.goal}`);
    console.log(`策略: ${simplePlan.strategy}`);
    console.log(`步骤数: ${simplePlan.steps.length}`);
    console.log(`复杂度: ${simplePlan.metadata?.complexity}`);
    console.log(`预计耗时: ${simplePlan.metadata?.expectedDuration}个单位\n`);
    console.log('执行步骤:');
    simplePlan.steps.forEach(step => {
        const indent = '  '.repeat(step.order - 1);
        console.log(`${indent}${step.order}. [${step.priority.toUpperCase()}] ${step.action}`);
        console.log(`${indent}   描述: ${step.description}`);
        if (step.expectedOutcome) {
            console.log(`${indent}   预期结果: ${step.expectedOutcome}`);
        }
    });
    // 测试2: 使用模型生成规划（使用Mock模型）
    console.log('\n\n2. 使用Mock模型生成规划：');
    const planningWithModel = new index_1.Planning({
        strategy: 'balanced',
        enableReflection: true,
        useModel: true, // 启用模型
        modelConfig: {} // 使用默认Mock模型
    });
    const modelPlan = await planningWithModel.generatePlan('开发一个Web应用', ['使用React框架', '需要数据库支持']);
    console.log(`\n规划ID: ${modelPlan.id}`);
    console.log(`目标: ${modelPlan.goal}`);
    console.log(`使用模型生成: ${modelPlan.metadata?.generatedByModel}`);
    console.log(`步骤数: ${modelPlan.steps.length}`);
    console.log('\n模型生成的步骤:');
    modelPlan.steps.forEach(step => {
        console.log(`${step.order}. [${step.priority}] ${step.action}`);
        console.log(`   ${step.description}`);
    });
    // 测试3: 复杂目标的规划（thorough策略）
    console.log('\n\n3. 使用thorough策略生成复杂目标的规划：');
    const complexPlanning = new index_1.Planning({
        strategy: 'thorough',
        enableReflection: true,
        maxSteps: 15
    });
    const complexPlan = await complexPlanning.generatePlan('开发一个完整的Agent系统，包括模型、规划、记忆、工具等层', ['时间限制为2周', '需要使用TypeScript', '必须可测试']);
    console.log(`\n规划ID: ${complexPlan.id}`);
    console.log(`目标: ${complexPlan.goal}`);
    console.log(`策略: ${complexPlan.strategy}`);
    console.log(`步骤数: ${complexPlan.steps.length}`);
    console.log(`约束条件:`);
    complexPlan.constraints?.forEach(c => console.log(`  - ${c}`));
    // 测试4: 规划优化
    console.log('\n\n4. 测试规划优化：');
    console.log(`优化前步骤数: ${simplePlan.steps.length}`);
    const optimizedPlan = planning.optimizePlan(simplePlan);
    console.log(`优化后步骤数: ${optimizedPlan.steps.length}`);
    console.log(`优化信息:`, optimizedPlan.metadata?.optimized);
    // 测试5: 规划反思
    console.log('\n\n5. 测试规划反思：');
    const reflection = planning.reflectOnPlan(simplePlan, '需要增加测试步骤');
    console.log(reflection);
    // 测试6: 不同策略的规划对比
    console.log('\n6. 不同策略的规划对比（使用规则引擎）：');
    const strategies = ['greedy', 'balanced', 'thorough'];
    for (const strategy of strategies) {
        const p = new index_1.Planning({ strategy });
        const plan = await p.generatePlan('完成项目');
        console.log(`策略: ${strategy.toUpperCase()}`);
        console.log(`  - 步骤数: ${plan.steps.length}`);
        console.log(`  - 复杂度: ${plan.metadata?.complexity}`);
        console.log(`  - 预计耗时: ${plan.metadata?.expectedDuration}个单位\n`);
    }
    console.log('=== 测试完成 ===');
}
testPlanning().catch(console.error);
//# sourceMappingURL=test.js.map