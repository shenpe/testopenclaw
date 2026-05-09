"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Planning = void 0;
// src/planning/index.ts - 规划层
const index_1 = require("../model/index");
/**
 * 规划层 - 负责生成执行计划
 */
class Planning {
    constructor(config = {}) {
        this.config = {
            maxSteps: config.maxSteps || 10,
            strategy: config.strategy || 'balanced',
            enableReflection: config.enableReflection !== false,
            allowBacktracking: config.allowBacktracking !== false,
            useModel: config.useModel || false
        };
        // 如果配置了使用模型，初始化模型
        if (this.config.useModel) {
            const modelType = this.config.modelConfig?.modelName ? 'openai' : 'mock';
            this.model = index_1.ModelFactory.createModel(modelType, this.config.modelConfig || {});
            console.log(`[Planning] 已初始化${modelType}模型用于规划生成`);
        }
    }
    /**
     * 生成规划
     */
    async generatePlan(goal, constraints = []) {
        console.log(`[Planning] 为目标生成规划: "${goal}"`);
        const planId = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        let steps;
        // 如果启用了模型，使用模型生成规划
        if (this.config.useModel && this.model) {
            console.log(`[Planning] 使用模型生成规划...`);
            steps = await this.generatePlanWithModel(goal, constraints);
        }
        else {
            // 否则使用规则引擎生成规划
            console.log(`[Planning] 使用规则引擎生成规划...`);
            steps = this.decomposeGoal(goal, constraints);
        }
        // 排序步骤
        const orderedSteps = this.orderSteps(steps);
        // 创建规划
        const plan = {
            id: planId,
            goal,
            description: `为实现目标"${goal}"生成的执行计划`,
            steps: orderedSteps,
            constraints,
            strategy: this.config.strategy,
            createdAt: new Date(),
            metadata: {
                decompositionDepth: this.calculateDecompositionDepth(steps),
                complexity: this.estimatePlanComplexity(steps),
                expectedDuration: this.estimatePlanDuration(steps),
                generatedByModel: this.config.useModel
            }
        };
        console.log(`[Planning] 规划生成完成，包含 ${orderedSteps.length} 个步骤`);
        return plan;
    }
    /**
     * 使用模型生成规划
     */
    async generatePlanWithModel(goal, constraints) {
        if (!this.model) {
            throw new Error('Model is not initialized');
        }
        try {
            // 构建提示词
            const prompt = this.buildPlanningPrompt(goal, constraints);
            // 调用模型
            const response = await this.model.generate(prompt);
            // 解析模型输出
            const steps = this.parsePlanSteps(response.text, goal);
            console.log(`[Planning] 模型生成了 ${steps.length} 个规划步骤`);
            return steps;
        }
        catch (error) {
            console.error('[Planning] 模型调用失败:', error);
            console.log('[Planning] 回退到规则引擎');
            return this.decomposeGoal(goal, constraints);
        }
    }
    /**
     * 构建规划提示词
     */
    buildPlanningPrompt(goal, constraints) {
        let prompt = `你是一个专业的任务规划助手。

任务目标: ${goal}

${constraints.length > 0 ? `约束条件:\n${constraints.map(c => `- ${c}`).join('\n')}\n` : ''}

请为完成这个目标生成详细的执行计划。返回JSON格式，每个步骤包含:
{
  "action": "步骤名称",
  "description": "详细描述",
  "expectedOutcome": "预期结果",
  "estimatedCost": 数字
  "priority": "high|medium|low",
}

请返回一个步骤数组。`;
        return prompt;
    }
    /**
     * 解析模型返回的规划步骤
     */
    parsePlanSteps(text, goal) {
        const steps = [];
        try {
            // 尝试从文本中提取JSON
            const jsonMatch = text.match(/\[[\s\S]*\]/);
            if (!jsonMatch) {
                throw new Error('No JSON array found in response');
            }
            const parsedSteps = JSON.parse(jsonMatch[0]);
            parsedSteps.forEach((step, index) => {
                steps.push({
                    id: `step_${index + 1}`,
                    order: index + 1,
                    action: step.action || 'unknown',
                    description: step.description || '',
                    expectedOutcome: step.expectedOutcome,
                    priority: step.priority || 'medium',
                    estimatedCost: step.estimatedCost || 1,
                    prerequisites: index > 0 ? [`step_${index}`] : undefined
                });
            });
        }
        catch (error) {
            console.warn('[Planning] 无法解析模型输出，使用默认规划');
            // 如果解析失败，使用默认规划
            return this.decomposeGoal(goal, []);
        }
        return steps;
    }
    /**
     * 分解目标为具体步骤
     */
    decomposeGoal(goal, constraints) {
        const steps = [];
        let stepOrder = 1;
        // 根据不同的策略生成不同数量的步骤
        const baseSteps = this.config.strategy === 'thorough' ? 5 :
            this.config.strategy === 'balanced' ? 3 : 2;
        // 第一步：分析阶段
        steps.push({
            id: `step_${stepOrder}`,
            order: stepOrder++,
            action: 'analyze',
            description: `分析目标：${goal}`,
            expectedOutcome: '理解目标的具体需求和约束条件',
            priority: 'high',
            estimatedCost: 1
        });
        // 中间步骤：执行阶段
        for (let i = 0; i < baseSteps; i++) {
            const stepTypes = ['prepare', 'execute', 'validate', 'optimize', 'refine'];
            const stepType = stepTypes[i % stepTypes.length];
            steps.push({
                id: `step_${stepOrder}`,
                order: stepOrder++,
                action: stepType,
                description: `执行阶段 ${i + 1}: ${this.getStepDescription(stepType)}`,
                expectedOutcome: this.getExpectedOutcome(stepType),
                prerequisites: i > 0 ? [`step_${stepOrder - 2}`] : undefined,
                priority: i === 0 ? 'high' : 'medium',
                estimatedCost: 2 + i
            });
        }
        // 最后一步：验证阶段
        steps.push({
            id: `step_${stepOrder}`,
            order: stepOrder++,
            action: 'verify',
            description: '验证规划是否按预期执行',
            expectedOutcome: '确认目标已达成',
            prerequisites: [`step_${stepOrder - 2}`],
            priority: 'high',
            estimatedCost: 1
        });
        return steps;
    }
    /**
     * 获取步骤描述
     */
    getStepDescription(stepType) {
        const descriptions = {
            'prepare': '准备必要的资源和环境',
            'execute': '执行主要操作',
            'validate': '验证结果的正确性',
            'optimize': '优化性能和效率',
            'refine': '细化和改进方案'
        };
        return descriptions[stepType] || '执行操作';
    }
    /**
     * 获取预期输出
     */
    getExpectedOutcome(stepType) {
        const outcomes = {
            'prepare': '资源已准备就绪',
            'execute': '主要操作已完成',
            'validate': '结果验证通过',
            'optimize': '性能已优化',
            'refine': '方案已改进'
        };
        return outcomes[stepType] || '操作完成';
    }
    /**
     * 排序步骤
     */
    orderSteps(steps) {
        // 简单的排序：根据依赖关系排序
        const sorted = [];
        const visited = new Set();
        const visit = (step) => {
            if (visited.has(step.id))
                return;
            // 先访问前置条件
            if (step.prerequisites) {
                step.prerequisites.forEach(preId => {
                    const preStep = steps.find(s => s.id === preId);
                    if (preStep)
                        visit(preStep);
                });
            }
            visited.add(step.id);
            sorted.push(step);
        };
        steps.forEach(step => visit(step));
        // 重新分配order
        return sorted.map((step, index) => ({
            ...step,
            order: index + 1
        }));
    }
    /**
     * 计算分解深度
     */
    calculateDecompositionDepth(steps) {
        let maxDepth = 0;
        const visited = new Set();
        const calculateDepth = (stepId, currentDepth) => {
            if (visited.has(stepId))
                return currentDepth;
            visited.add(stepId);
            const step = steps.find(s => s.id === stepId);
            if (!step || !step.prerequisites)
                return currentDepth;
            const maxChildDepth = Math.max(...step.prerequisites.map(preId => calculateDepth(preId, currentDepth + 1)));
            return maxChildDepth;
        };
        steps.forEach(step => {
            const depth = calculateDepth(step.id, 0);
            maxDepth = Math.max(maxDepth, depth);
        });
        return maxDepth;
    }
    /**
     * 估计规划复杂度
     */
    estimatePlanComplexity(steps) {
        const totalCost = steps.reduce((sum, step) => sum + (step.estimatedCost || 0), 0);
        if (totalCost > 20)
            return 'high';
        if (totalCost > 10)
            return 'medium';
        return 'low';
    }
    /**
     * 估计规划执行时间
     */
    estimatePlanDuration(steps) {
        return steps.reduce((sum, step) => sum + (step.estimatedCost || 0), 0);
    }
    /**
     * 优化规划
     */
    optimizePlan(plan) {
        console.log(`[Planning] 优化规划: ${plan.id}`);
        // 移除低优先级的冗余步骤
        const optimizedSteps = plan.steps.filter((step, index) => {
            if (step.priority === 'low' && index > 0 && index < plan.steps.length - 1) {
                // 有一定概率移除低优先级步骤
                return Math.random() > 0.3;
            }
            return true;
        });
        // 合并相邻的类似步骤
        const mergedSteps = this.mergeSteps(optimizedSteps);
        return {
            ...plan,
            steps: mergedSteps.map((step, index) => ({
                ...step,
                order: index + 1
            })),
            metadata: {
                ...plan.metadata,
                optimized: true,
                originalStepsCount: plan.steps.length,
                optimizedStepsCount: mergedSteps.length
            }
        };
    }
    /**
     * 合并相邻的步骤
     */
    mergeSteps(steps) {
        if (steps.length < 2)
            return steps;
        const merged = [];
        let i = 0;
        while (i < steps.length) {
            let currentStep = steps[i];
            let j = i + 1;
            // 尝试合并相邻的步骤
            while (j < steps.length && this.canMergeSteps(currentStep, steps[j])) {
                currentStep = this.mergeTwo(currentStep, steps[j]);
                j++;
            }
            merged.push(currentStep);
            i = j;
        }
        return merged;
    }
    /**
     * 检查两个步骤是否可以合并
     */
    canMergeSteps(step1, step2) {
        // 同优先级且都不是关键步骤可以合并
        return step1.priority === step2.priority &&
            step1.priority !== 'high' &&
            step1.action === step2.action;
    }
    /**
     * 合并两个步骤
     */
    mergeTwo(step1, step2) {
        return {
            ...step1,
            description: `${step1.description}; ${step2.description}`,
            estimatedCost: (step1.estimatedCost || 0) + (step2.estimatedCost || 0)
        };
    }
    /**
     * 反思规划
     */
    reflectOnPlan(plan, feedback) {
        console.log(`[Planning] 对规划进行反思`);
        let reflection = `规划反思报告 (ID: ${plan.id})\n`;
        reflection += `目标: ${plan.goal}\n`;
        reflection += `步骤数: ${plan.steps.length}\n`;
        reflection += `预计复杂度: ${plan.metadata?.complexity}\n`;
        reflection += `预计耗时: ${plan.metadata?.expectedDuration}个单位\n`;
        if (feedback) {
            reflection += `\n用户反馈: ${feedback}\n`;
        }
        reflection += `\n规划评估:\n`;
        reflection += `- 目标清晰度: ${this.evaluateClarity(plan)}\n`;
        reflection += `- 步骤合理性: ${this.evaluateReasonableness(plan)}\n`;
        reflection += `- 可执行性: ${this.evaluateExecutability(plan)}\n`;
        return reflection;
    }
    /**
     * 评估目标清晰度
     */
    evaluateClarity(plan) {
        const goalLength = plan.goal.length;
        if (goalLength < 10)
            return '低 - 目标描述过于简洁';
        if (goalLength < 50)
            return '中等 - 目标描述尚可';
        return '高 - 目标描述详细';
    }
    /**
     * 评估步骤合理性
     */
    evaluateReasonableness(plan) {
        const avgCost = plan.steps.reduce((sum, s) => sum + (s.estimatedCost || 0), 0) / plan.steps.length;
        if (avgCost < 1.5)
            return '高 - 步骤成本均衡';
        if (avgCost < 2.5)
            return '中等 - 步骤成本较均衡';
        return '低 - 步骤成本分布不均';
    }
    /**
     * 评估可执行性
     */
    evaluateExecutability(plan) {
        const highPriorityCount = plan.steps.filter(s => s.priority === 'high').length;
        const ratio = highPriorityCount / plan.steps.length;
        if (ratio > 0.5)
            return '低 - 高优先级步骤过多，执行压力大';
        if (ratio > 0.3)
            return '中等 - 高优先级步骤适量';
        return '高 - 高优先级步骤合理，易于执行';
    }
}
exports.Planning = Planning;
//# sourceMappingURL=index.js.map