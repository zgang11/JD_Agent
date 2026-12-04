import type { ResearchGraphState } from '../graph/state'

/**
 * Writer 节点（W1 实现）：
 * 基于 notes + sourceRegistry 生成带 [S_id] 引用的草稿。
 * 硬约束：只能引用 registry 中已存在的 ID；budgetExhausted 时输出精简版。
 */
export async function writerNode(
    _state: ResearchGraphState
): Promise<Partial<ResearchGraphState>> {
    throw new Error('writerNode 未实现：W1 里程碑（结构化报告 + 强制引用）')
}
