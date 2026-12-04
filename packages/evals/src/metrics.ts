import { THRESHOLDS, type EvalMetrics, type ThresholdKey } from './thresholds'

export function ratio(numerator: number, denominator: number): number {
    if (denominator <= 0) return 0
    return numerator / denominator
}

/** 延迟与成本"越低越好"，其余指标"越高越好" */
const LOWER_IS_BETTER: ReadonlySet<ThresholdKey> = new Set(['p95LatencyMs', 'costUsd'])

export interface GateResult {
    ok: boolean
    failures: string[]
}

/** CI 门禁：任一指标缺失或不达标即失败 */
export function evaluateGate(metrics: EvalMetrics): GateResult {
    const failures: string[] = []

    for (const [key, threshold] of Object.entries(THRESHOLDS) as Array<[ThresholdKey, number]>) {
        const actual = metrics[key]
        if (actual === undefined) {
            failures.push(`${key}: 缺失`)
            continue
        }
        const pass = LOWER_IS_BETTER.has(key) ? actual <= threshold : actual >= threshold
        if (!pass) {
            failures.push(`${key}: ${actual}（阈值 ${threshold}）`)
        }
    }

    return { ok: failures.length === 0, failures }
}
