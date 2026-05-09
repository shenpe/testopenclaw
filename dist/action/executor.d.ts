import { Plan, PlanStep } from '../planning';
import { ActionContext, ActionHandler, ActionHistoryEntry, ActionPlanStep, ActionRequest, ActionResult } from './types';
export interface PlanExecutionReport {
    planId?: string;
    success: boolean;
    results: ActionHistoryEntry[];
    errors: string[];
}
export declare class ActionExecutor {
    context: ActionContext;
    private handlers;
    private history;
    constructor(context: ActionContext, customHandlers?: Record<string, ActionHandler>);
    registerHandler(actionName: string, handler: ActionHandler): void;
    getHandler(actionName: string): ActionHandler | undefined;
    execute(request: ActionRequest): Promise<ActionResult>;
    executePlan(steps: (PlanStep | ActionPlanStep)[], haltOnFailure?: boolean): Promise<PlanExecutionReport>;
    executePlanFromPlan(plan: Plan, haltOnFailure?: boolean): Promise<PlanExecutionReport>;
    getHistory(): ActionHistoryEntry[];
    resetHistory(): void;
    private pushHistory;
    private registerDefaultHandlers;
}
//# sourceMappingURL=executor.d.ts.map