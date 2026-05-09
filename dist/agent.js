"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Agent = void 0;
// src/agent.ts - Agent����
const environment_1 = require("./environment");
const planning_1 = require("./planning");
const action_1 = require("./action");
class Agent {
    constructor() {
        this.environment = new environment_1.Environment({
            status: 'initialized',
            step: 0,
        });
        this.planning = new planning_1.Planning({
            enableReflection: false,
            useModel: false,
            strategy: 'balanced'
        });
        this.actionExecutor = new action_1.ActionExecutor({
            environment: this.environment,
            metadata: { agent: 'main' }
        });
        this.environment.on((event) => {
            console.log('[Environment event]', event.type, event.key ?? '', event.value ?? '', 'state:', event.state);
        });
    }
    async run() {
        console.log('Agent is running...');
        const goal = '����һ���ṹ��ִ�мƻ���ִ����Ҫ����';
        const constraints = ['���ֿɶ�', '���ȸ�Ч', '�ȷ�����ִ��'];
        const plan = await this.planning.generatePlan(goal, constraints);
        console.log('[Planner] ���ɹ滮��', plan.steps.map(step => `${step.order}.${step.action}`));
        const report = await this.actionExecutor.executePlanFromPlan(plan);
        console.log('[Executor] ִ�н����', {
            success: report.success,
            errors: report.errors,
            executedSteps: report.results.length
        });
        if (!report.success) {
            console.warn('[Agent] �ƻ�ִ�й����г��ִ�������ֹ');
        }
        this.environment.set('lastPlanId', plan.id);
        this.environment.set('lastExecutionSuccess', report.success);
        this.environment.update({ step: this.environment.get('step') + 1, mode: 'completed' });
        console.log('[Agent] ���ջ���״̬��');
        console.log(this.environment.describe());
    }
}
exports.Agent = Agent;
//# sourceMappingURL=agent.js.map