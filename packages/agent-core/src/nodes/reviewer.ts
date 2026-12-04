import type { ResearchGraphState } from '../graph/state'

/**
 * Reviewer 节点（W1 实现）：
 * 校验引用合法性（guards/sourceValidator）与维度覆盖度，
 * 输出 review（ok + issues），并递增 revisionCount 驱动条件回边。
 */
export async function reviewerNode(
    _state: ResearchGraphState
): Promise<Partial<ResearchGraphState>> {
    throw new Error('reviewerNode 未实现：W1 里程碑（引用与覆盖度校验）')
}
