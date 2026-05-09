import { ModelConfig } from '../model/index';
/**
 * 规划步骤接口
 */
export interface PlanStep {
    id: string;
    order: number;
    action: string;
    description: string;
    expectedOutcome?: string;
    prerequisites?: string[];
    priority: 'high' | 'medium' | 'low';
    estimatedCost?: number;
}
/**
 * 规划接口
 */
export interface Plan {
    id: string;
    goal: string;
    description?: string;
    steps: PlanStep[];
    constraints?: string[];
    strategy: 'greedy' | 'balanced' | 'thorough';
    createdAt: Date;
    metadata?: Record<string, any>;
}
/**
 * 规划配置
 */
export interface PlanningConfig {
    maxSteps?: number;
    strategy?: 'greedy' | 'balanced' | 'thorough';
    enableReflection?: boolean;
    allowBacktracking?: boolean;
    useModel?: boolean;
    modelConfig?: ModelConfig;
}
/**
 * 规划层 - 负责生成执行计划
 */
export declare class Planning {
    private config;
    private model?;
    constructor(config?: PlanningConfig);
    /**
     * 生成规划
     */
    generatePlan(goal: string, constraints?: string[]): Promise<Plan>;
    /**
     * 使用模型生成规划
     */
    private generatePlanWithModel;
    /**
     * 构建规划提示词
     */
    private buildPlanningPrompt;
    /**
     * 解析模型返回的规划步骤
     */
    private parsePlanSteps;
    /**
     * 分解目标为具体步骤
     */
    private decomposeGoal;
    /**
     * 获取步骤描述
     */
    private getStepDescription;
    /**
     * 获取预期输出
     */
    private getExpectedOutcome;
    /**
     * 排序步骤
     */
    private orderSteps;
    /**
     * 计算分解深度
     */
    private calculateDecompositionDepth;
    /**
     * 估计规划复杂度
     */
    private estimatePlanComplexity;
    /**
     * 估计规划执行时间
     */
    private estimatePlanDuration;
    /**
     * 优化规划
     */
    optimizePlan(plan: Plan): Plan;
    /**
     * 合并相邻的步骤
     */
    private mergeSteps;
    /**
     * 检查两个步骤是否可以合并
     */
    private canMergeSteps;
    /**
     * 合并两个步骤
     */
    private mergeTwo;
    /**
     * 反思规划
     */
    reflectOnPlan(plan: Plan, feedback?: string): string;
    /**
     * 评估目标清晰度
     */
    private evaluateClarity;
    /**
     * 评估步骤合理性
     */
    private evaluateReasonableness;
    /**
     * 评估可执行性
     */
    private evaluateExecutability;
}
//# sourceMappingURL=index.d.ts.map