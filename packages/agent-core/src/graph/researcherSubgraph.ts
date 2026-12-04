/**
 * Researcher 子图（W1 实现）：
 * 单个任务：search → extract → 去重 → 写入 SourceRegistry，产出 ResearchNote。
 *
 * 由父图通过 Send API 按 ResearchTask 动态实例化并行执行；
 * 返回的 notes / sourceRegistry 增量由主图 reducer 合并。
 */
export function buildResearcherSubgraph(): never {
    throw new Error('buildResearcherSubgraph 未实现：W1 里程碑')
}
