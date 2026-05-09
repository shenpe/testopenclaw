// src/environment/index.ts - »·¾³

export type EnvironmentState = Record<string, unknown>;

export type EnvironmentEventType = 'set' | 'update' | 'delete' | 'reset' | 'observation';

export interface EnvironmentEvent {
  type: EnvironmentEventType;
  key?: string;
  value?: unknown;
  previousValue?: unknown;
  state: EnvironmentState;
}

export type EnvironmentListener = (event: EnvironmentEvent) => void;

export class Environment {
  private state: EnvironmentState;
  private listeners: Set<EnvironmentListener> = new Set();

  constructor(initialState: EnvironmentState = {}) {
    this.state = { ...initialState };
  }

  get<T = unknown>(key: string): T | undefined {
    return this.state[key] as T | undefined;
  }

  set(key: string, value: unknown): void {
    const previousValue = this.state[key];
    this.state[key] = value;
    this.emit({
      type: 'set',
      key,
      value,
      previousValue,
      state: this.snapshot(),
    });
  }

  has(key: string): boolean {
    return Object.prototype.hasOwnProperty.call(this.state, key);
  }

  delete(key: string): boolean {
    const previousValue = this.state[key];
    const deleted = delete this.state[key];
    if (deleted) {
      this.emit({
        type: 'delete',
        key,
        previousValue,
        state: this.snapshot(),
      });
    }
    return deleted;
  }

  update(state: EnvironmentState): void {
    Object.assign(this.state, state);
    this.emit({
      type: 'update',
      state: this.snapshot(),
    });
  }

  merge(state: EnvironmentState): void {
    this.state = deepMerge(this.state, state);
    this.emit({
      type: 'update',
      state: this.snapshot(),
    });
  }

  applyObservation(observation: EnvironmentState): void {
    this.update(observation);
    this.emit({
      type: 'observation',
      state: this.snapshot(),
    });
  }

  reset(initialState: EnvironmentState = {}): void {
    this.state = { ...initialState };
    this.emit({
      type: 'reset',
      state: this.snapshot(),
    });
  }

  clear(): void {
    this.state = {};
    this.emit({
      type: 'reset',
      state: this.snapshot(),
    });
  }

  snapshot(): EnvironmentState {
    return { ...this.state };
  }

  on(listener: EnvironmentListener): void {
    this.listeners.add(listener);
  }

  off(listener: EnvironmentListener): void {
    this.listeners.delete(listener);
  }

  toJSON(): EnvironmentState {
    return this.snapshot();
  }

  describe(): string {
    return JSON.stringify(this.state, null, 2);
  }

  private emit(event: EnvironmentEvent): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }
}

function deepMerge(target: EnvironmentState, source: EnvironmentState): EnvironmentState {
  const result: EnvironmentState = { ...target };

  for (const key of Object.keys(source)) {
    const sourceValue = source[key];
    const targetValue = result[key];

    if (isPlainObject(targetValue) && isPlainObject(sourceValue)) {
      result[key] = deepMerge(targetValue as EnvironmentState, sourceValue as EnvironmentState);
    } else {
      result[key] = sourceValue;
    }
  }

  return result;
}

function isPlainObject(value: unknown): value is EnvironmentState {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
