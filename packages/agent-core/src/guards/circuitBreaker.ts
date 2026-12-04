/**
 * 三重熔断的纯函数实现（W2 接入图节点与 middleware）。
 * 熔断 ≠ 报错：任一上限触发后走降级路径，保证始终有产物输出。
 */
export interface CircuitBreakerLimits {
    tokenBudget: number
    maxSteps: number
    timeoutMs: number
}

export const DEFAULT_LIMITS: CircuitBreakerLimits = {
    tokenBudget: 80_000,
    maxSteps: 25,
    timeoutMs: 180_000,
}

export interface UsageLike {
    total_tokens?: number
}

export function accumulateTokens(current: number, usage?: UsageLike): number {
    return current + (usage?.total_tokens ?? 0)
}

export function isTokenBudgetExhausted(
    tokens: number,
    limit: number = DEFAULT_LIMITS.tokenBudget
): boolean {
    return tokens >= limit
}

export function isStepLimitReached(
    steps: number,
    limit: number = DEFAULT_LIMITS.maxSteps
): boolean {
    return steps >= limit
}

/** 单任务总时长上限：配合各节点的 AbortSignal 中止在途请求 */
export function createTimeoutSignal(ms: number = DEFAULT_LIMITS.timeoutMs): AbortSignal {
    return AbortSignal.timeout(ms)
}
