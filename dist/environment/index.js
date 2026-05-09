"use strict";
// src/environment/index.ts - ����
Object.defineProperty(exports, "__esModule", { value: true });
exports.Environment = void 0;
class Environment {
    constructor(initialState = {}) {
        this.listeners = new Set();
        this.state = { ...initialState };
    }
    get(key) {
        return this.state[key];
    }
    set(key, value) {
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
    has(key) {
        return Object.prototype.hasOwnProperty.call(this.state, key);
    }
    delete(key) {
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
    update(state) {
        Object.assign(this.state, state);
        this.emit({
            type: 'update',
            state: this.snapshot(),
        });
    }
    merge(state) {
        this.state = deepMerge(this.state, state);
        this.emit({
            type: 'update',
            state: this.snapshot(),
        });
    }
    applyObservation(observation) {
        this.update(observation);
        this.emit({
            type: 'observation',
            state: this.snapshot(),
        });
    }
    reset(initialState = {}) {
        this.state = { ...initialState };
        this.emit({
            type: 'reset',
            state: this.snapshot(),
        });
    }
    clear() {
        this.state = {};
        this.emit({
            type: 'reset',
            state: this.snapshot(),
        });
    }
    snapshot() {
        return { ...this.state };
    }
    on(listener) {
        this.listeners.add(listener);
    }
    off(listener) {
        this.listeners.delete(listener);
    }
    toJSON() {
        return this.snapshot();
    }
    describe() {
        return JSON.stringify(this.state, null, 2);
    }
    emit(event) {
        for (const listener of this.listeners) {
            listener(event);
        }
    }
}
exports.Environment = Environment;
function deepMerge(target, source) {
    const result = { ...target };
    for (const key of Object.keys(source)) {
        const sourceValue = source[key];
        const targetValue = result[key];
        if (isPlainObject(targetValue) && isPlainObject(sourceValue)) {
            result[key] = deepMerge(targetValue, sourceValue);
        }
        else {
            result[key] = sourceValue;
        }
    }
    return result;
}
function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
//# sourceMappingURL=index.js.map