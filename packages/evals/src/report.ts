import type { GateResult } from './metrics'
import { THRESHOLDS, type EvalMetrics, type ThresholdKey } from './thresholds'

export function renderMarkdownReport(
    metrics: EvalMetrics,
    gate: GateResult,
    caseCount: number
): string {
    const lines = [
        '# Eval Report',
        '',
        `- 用例数：${caseCount}`,
        `- 门禁结果：${gate.ok ? 'PASS' : 'FAIL'}`,
        '',
        '| 指标 | 实际值 | 阈值 |',
        '|---|---|---|',
    ]

    for (const [key, threshold] of Object.entries(THRESHOLDS)) {
        lines.push(`| ${key} | ${metrics[key as ThresholdKey] ?? 'N/A'} | ${threshold} |`)
    }

    if (!gate.ok) {
        lines.push('', '## 未通过项', '', ...gate.failures.map((failure) => `- ${failure}`))
    }

    return lines.join('\n')
}
