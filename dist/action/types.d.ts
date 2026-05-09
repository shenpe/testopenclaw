import { Environment } from '../environment';
import { Memory } from '../memory';
import { PlanStep } from '../planning';
export interface ActionRequest {
    name: string;
    params?: Record<string, unknown>;
}
export interface ActionResult {
    actionName: string;
    success: boolean;
    output?: unknown;
    error?: string;
    executedAt: Date;
}
export interface ActionHistoryEntry {
    request: ActionRequest;
    result: ActionResult;
    contextSnapshot: {
        environment: Record<string, unknown>;
        metadata?: Record<string, unknown>;
    };
}
export interface ActionContext {
    environment: Environment;
    memory?: Memory;
    metadata?: Record<string, unknown>;
}
export interface ActionPlanStep extends PlanStep {
    params?: Record<string, unknown>;
}
export type ActionHandler = (request: ActionRequest, context: ActionContext) => Promise<ActionResult>;
//# sourceMappingURL=types.d.ts.map