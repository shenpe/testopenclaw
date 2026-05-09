import { Plan, PlanStep } from '../planning';
import { ActionContext, ActionHandler, ActionHistoryEntry, ActionPlanStep, ActionRequest, ActionResult } from './types';
import { defaultActionHandlers } from './handlers';

export interface PlanExecutionReport {
  planId?: string;
  success: boolean;
  results: ActionHistoryEntry[];
  errors: string[];
}

export class ActionExecutor {
  private handlers = new Map<string, ActionHandler>();
  private history: ActionHistoryEntry[] = [];

  constructor(public context: ActionContext, customHandlers: Record<string, ActionHandler> = {}) {
    this.registerDefaultHandlers();
    Object.entries(customHandlers).forEach(([actionName, handler]) => this.registerHandler(actionName, handler));
  }

  registerHandler(actionName: string, handler: ActionHandler): void {
    this.handlers.set(actionName.toLowerCase(), handler);
  }

  getHandler(actionName: string): ActionHandler | undefined {
    return this.handlers.get(actionName.toLowerCase());
  }

  async execute(request: ActionRequest): Promise<ActionResult> {
    const actionName = request.name.toLowerCase();
    const handler = this.getHandler(actionName);

    if (!handler) {
      const result: ActionResult = {
        actionName: request.name,
        success: false,
        error: `未知动作：${request.name}`,
        executedAt: new Date()
      };
      this.pushHistory(request, result);
      return result;
    }

    try {
      const result = await handler(request, this.context);
      this.pushHistory(request, result);
      return result;
    } catch (error) {
      const result: ActionResult = {
        actionName: request.name,
        success: false,
        error: error instanceof Error ? error.message : String(error),
        executedAt: new Date()
      };
      this.pushHistory(request, result);
      return result;
    }
  }

  async executePlan(steps: (PlanStep | ActionPlanStep)[], haltOnFailure = true): Promise<PlanExecutionReport> {
    const results: ActionHistoryEntry[] = [];
    const errors: string[] = [];

    for (const step of steps) {
      const request: ActionRequest = {
        name: step.action,
        params: (step as ActionPlanStep).params || {
          action: step.action,
          description: step.description,
          expectedOutcome: step.expectedOutcome
        }
      };

      const result = await this.execute(request);
      results.push(this.history[this.history.length - 1]);

      if (!result.success) {
        errors.push(result.error || `动作 ${step.action} 执行失败`);
        if (haltOnFailure) {
          break;
        }
      }
    }

    return {
      success: errors.length === 0,
      results,
      errors
    };
  }

  async executePlanFromPlan(plan: Plan, haltOnFailure = true): Promise<PlanExecutionReport> {
    const report = await this.executePlan(plan.steps, haltOnFailure);
    return {
      ...report,
      planId: plan.id
    };
  }

  getHistory(): ActionHistoryEntry[] {
    return [...this.history];
  }

  resetHistory(): void {
    this.history = [];
  }

  private pushHistory(request: ActionRequest, result: ActionResult): void {
    this.history.push({
      request,
      result,
      contextSnapshot: {
        environment: this.context.environment.snapshot(),
        metadata: this.context.metadata
      }
    });
  }

  private registerDefaultHandlers(): void {
    Object.entries(defaultActionHandlers).forEach(([actionName, handler]) => {
      this.registerHandler(actionName, handler);
    });
  }
}
