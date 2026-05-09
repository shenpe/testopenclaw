"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionExecutor = void 0;
const handlers_1 = require("./handlers");
class ActionExecutor {
    constructor(context, customHandlers = {}) {
        this.context = context;
        this.handlers = new Map();
        this.history = [];
        this.registerDefaultHandlers();
        Object.entries(customHandlers).forEach(([actionName, handler]) => this.registerHandler(actionName, handler));
    }
    registerHandler(actionName, handler) {
        this.handlers.set(actionName.toLowerCase(), handler);
    }
    getHandler(actionName) {
        return this.handlers.get(actionName.toLowerCase());
    }
    async execute(request) {
        const actionName = request.name.toLowerCase();
        const handler = this.getHandler(actionName);
        if (!handler) {
            const result = {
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
        }
        catch (error) {
            const result = {
                actionName: request.name,
                success: false,
                error: error instanceof Error ? error.message : String(error),
                executedAt: new Date()
            };
            this.pushHistory(request, result);
            return result;
        }
    }
    async executePlan(steps, haltOnFailure = true) {
        const results = [];
        const errors = [];
        for (const step of steps) {
            const request = {
                name: step.action,
                params: step.params || {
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
    async executePlanFromPlan(plan, haltOnFailure = true) {
        const report = await this.executePlan(plan.steps, haltOnFailure);
        return {
            ...report,
            planId: plan.id
        };
    }
    getHistory() {
        return [...this.history];
    }
    resetHistory() {
        this.history = [];
    }
    pushHistory(request, result) {
        this.history.push({
            request,
            result,
            contextSnapshot: {
                environment: this.context.environment.snapshot(),
                metadata: this.context.metadata
            }
        });
    }
    registerDefaultHandlers() {
        Object.entries(handlers_1.defaultActionHandlers).forEach(([actionName, handler]) => {
            this.registerHandler(actionName, handler);
        });
    }
}
exports.ActionExecutor = ActionExecutor;
//# sourceMappingURL=executor.js.map