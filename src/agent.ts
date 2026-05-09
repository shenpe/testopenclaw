// src/agent.ts - Agent主类
import { Environment } from './environment';
import { Planning } from './planning';
import { ActionExecutor } from './action';

export class Agent {
  private environment = new Environment({
    status: 'initialized',
    step: 0,
  });

  private planning = new Planning({
    enableReflection: false,
    useModel: false,
    strategy: 'balanced'
  });

  private actionExecutor = new ActionExecutor({
    environment: this.environment,
    metadata: { agent: 'main' }
  });

  constructor() {
    this.environment.on((event) => {
      console.log('[Environment event]', event.type, event.key ?? '', event.value ?? '', 'state:', event.state);
    });
  }

  async run(): Promise<void> {
    console.log('Agent is running...');

    const goal = '生成一个结构化执行计划并执行主要动作';
    const constraints = ['保持可读', '优先高效', '先分析再执行'];

    const plan = await this.planning.generatePlan(goal, constraints);
    console.log('[Planner] 生成规划：', plan.steps.map(step => `${step.order}.${step.action}`));

    const report = await this.actionExecutor.executePlanFromPlan(plan);

    console.log('[Executor] 执行结果：', {
      success: report.success,
      errors: report.errors,
      executedSteps: report.results.length
    });

    if (!report.success) {
      console.warn('[Agent] 计划执行过程中出现错误，已中止');
    }

    this.environment.set('lastPlanId', plan.id);
    this.environment.set('lastExecutionSuccess', report.success);
    this.environment.update({ step: this.environment.get<number>('step')! + 1, mode: 'completed' });

    console.log('[Agent] 最终环境状态：');
    console.log(this.environment.describe());
  }
}
