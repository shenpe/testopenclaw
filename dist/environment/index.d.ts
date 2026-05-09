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
export declare class Environment {
    private state;
    private listeners;
    constructor(initialState?: EnvironmentState);
    get<T = unknown>(key: string): T | undefined;
    set(key: string, value: unknown): void;
    has(key: string): boolean;
    delete(key: string): boolean;
    update(state: EnvironmentState): void;
    merge(state: EnvironmentState): void;
    applyObservation(observation: EnvironmentState): void;
    reset(initialState?: EnvironmentState): void;
    clear(): void;
    snapshot(): EnvironmentState;
    on(listener: EnvironmentListener): void;
    off(listener: EnvironmentListener): void;
    toJSON(): EnvironmentState;
    describe(): string;
    private emit;
}
//# sourceMappingURL=index.d.ts.map