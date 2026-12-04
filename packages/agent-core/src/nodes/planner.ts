import type { ResearchGraphState } from '../graph/state'

/**
 * Planner 节点（W1 实现）：
 * 输入调研目标 → toolStrategy(ResearchPlanSchema) 结构化输出 1~6 个子任务。
 * 约束：只拆解、不执行；失败时最多重试 1 次后降级为默认 4 类任务。
 */
export async function plannerNode(
    _state: ResearchGraphState
): Promise<Partial<ResearchGraphState>> {
    throw new Error('plannerNode 未实现：W1 里程碑（toolStrategy 结构化输出）')
}
