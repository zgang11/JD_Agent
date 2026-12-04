import type { ResearchGraphState } from '../graph/state'

/**
 * Researcher 节点（W1 实现）：
 * 接收单个 ResearchTask → search/extract → 写 notes 与 sourceRegistry。
 * 并行执行时只返回增量更新，由 reducer 合并，禁止原地修改 state。
 */
export async function researcherNode(
    _state: ResearchGraphState
): Promise<Partial<ResearchGraphState>> {
    throw new Error('researcherNode 未实现：W1 里程碑（Send 扇出 + SourceRegistry 写入）')
}
