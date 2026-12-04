import { END, START, StateGraph } from '@langchain/langgraph'
import { researchState } from './state'
import { plannerNode } from '../nodes/planner'
import { researcherNode } from '../nodes/researcher'
import { writerNode } from '../nodes/writer'
import { reviewerNode } from '../nodes/reviewer'
import { shouldRevise } from './routes'

/**
 * 主图装配。
 *
 * 当前骨架（可编译、不可执行，节点为 W1 占位）：
 *   Planner -> Researcher -> Writer -> Reviewer -> (Writer | END)
 *
 * W1 升级为 Send API 动态扇出 Researcher 子图；
 * W2 在 Researcher 汇总后插入 HITL 审批与三重熔断降级路由。
 */
export function buildMainGraph() {
    return new StateGraph(researchState)
        .addNode('planner', plannerNode)
        .addNode('researcher', researcherNode)
        .addNode('writer', writerNode)
        .addNode('reviewer', reviewerNode)
        .addEdge(START, 'planner')
        .addEdge('planner', 'researcher')
        .addEdge('researcher', 'writer')
        .addEdge('writer', 'reviewer')
        .addConditionalEdges(
            'reviewer',
            (state) =>
                shouldRevise({
                    review: state.review,
                    revisionCount: state.revisionCount,
                }),
            {
                revise: 'writer',
                finalize: END,
            }
        )
        .compile()
}
