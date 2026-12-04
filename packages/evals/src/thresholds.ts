export const THRESHOLDS = {
    /** 结构化输出 schema 校验通过率 */
    schemaCompliance: 0.98,
    /** claim-level 引用支撑率（人工抽样 + judge） */
    citationSupport: 0.9,
    /** JD 维度覆盖度（judge） */
    coverage: 0.85,
    /** 报告综合质量（1~5 分制，judge 双评均值） */
    reportQuality: 4.0,
    /** P95 单任务耗时 */
    p95LatencyMs: 120_000,
    /** 单任务成本上限（美元） */
    costUsd: 0.15,
} as const

export type ThresholdKey = keyof typeof THRESHOLDS

export type EvalMetrics = Partial<Record<ThresholdKey, number>>
