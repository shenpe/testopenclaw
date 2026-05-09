import { ActionHandler, ActionRequest, ActionResult } from './types';

const createResult = (name: string, success: boolean, output?: unknown, error?: string): ActionResult => ({
  actionName: name,
  success,
  output,
  error,
  executedAt: new Date()
});

export const defaultActionHandlers: Record<string, ActionHandler> = {
  analyze: async (request, context) => {
    const payload = {
      ...request.params,
      analyzedAt: new Date().toISOString()
    };
    context.environment.set('analysis', payload);

    return createResult('analyze', true, {
      message: '分析完成',
      payload
    });
  },

  prepare: async (request, context) => {
    const resources = {
      required: request.params || {},
      preparedAt: new Date().toISOString()
    };
    context.environment.set('preparedResources', resources);

    return createResult('prepare', true, {
      message: '资源已准备',
      resources
    });
  },

  execute: async (request, context) => {
    const executionRecord = {
      action: request.params?.action || 'unknown',
      details: request.params || {},
      executedAt: new Date().toISOString()
    };
    context.environment.set('lastExecution', executionRecord);

    return createResult('execute', true, {
      message: '执行步骤已完成',
      executionRecord
    });
  },

  validate: async (request, context) => {
    const expectedOutcome = request.params?.expectedOutcome || 'unknown';
    const validation = {
      expectedOutcome,
      valid: true,
      validatedAt: new Date().toISOString()
    };
    context.environment.set('validation', validation);

    return createResult('validate', true, {
      message: '验证步骤已完成',
      validation
    });
  },

  verify: async (request, context) => {
    const verification = {
      verified: true,
      note: request.params?.note || '验证完成',
      verifiedAt: new Date().toISOString()
    };
    context.environment.set('verification', verification);

    return createResult('verify', true, {
      message: '目标已验证',
      verification
    });
  },

  observe: async (request, context) => {
    if (typeof (context.environment as any).applyObservation === 'function') {
      (context.environment as any).applyObservation(request.params || {});
    }

    return createResult('observe', true, {
      message: '观察数据已应用',
      observation: request.params
    });
  },

  noop: async (request) => createResult('noop', true, {
    message: '空操作，无需执行',
    params: request.params
  })
};
