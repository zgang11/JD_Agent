import { MessagesValue, ReducedValue, StateSchema } from '@langchain/langgraph'
import type { BaseMessage } from '@langchain/core/messages'
import * as z from 'zod'
import {
    FinalReportSchema,
    ResearchNoteSchema,
    ResearchPlanSchema,
    ReviewResultSchema,
    SourceSchema,
    type FinalReport,
    type ResearchNote,
    type ResearchPlan,
    type ReviewResult,
    type SourceRegistry,
} from '../schemas/research'
import { mergeSourceRegistry } from '../tools/registry'

const noteInputSchema = z.union([ResearchNoteSchema, z.array(ResearchNoteSchema)])

/**
 * 主图状态定义（唯一数据来源见 schemas/research.ts）。
 *
 * 并行写合并规则：
 * - notes：追加
 * - sourceRegistry：按稳定 ID 合并去重
 */
export const researchState = new StateSchema({
    messages: MessagesValue,
    plan: ResearchPlanSchema.optional(),
    notes: new ReducedValue(
        z.array(ResearchNoteSchema).default(() => []),
        {
            inputSchema: noteInputSchema,
            reducer: (current, next) => [
                ...current,
                ...(Array.isArray(next) ? next : [next]),
            ],
        }
    ),
    sourceRegistry: new ReducedValue(
        z.record(z.string(), SourceSchema).default(() => ({})),
        {
            inputSchema: z.record(z.string(), SourceSchema),
            reducer: (current, next) => mergeSourceRegistry(current, next),
        }
    ),
    draft: z.string().optional(),
    review: ReviewResultSchema.optional(),
    revisionCount: z.number().default(0),
    budgetExhausted: z.boolean().default(false),
    report: FinalReportSchema.optional(),
    uncovered: z.array(z.string()).default(() => []),
})

/**
 * 节点函数的入参类型视图。
 * 与 researchState 保持同构；后续可由 StateSchema 推导替换。
 */
export interface ResearchGraphState {
    messages: BaseMessage[]
    plan?: ResearchPlan
    notes: ResearchNote[]
    sourceRegistry: SourceRegistry
    draft?: string
    review?: ReviewResult
    revisionCount: number
    budgetExhausted: boolean
    report?: FinalReport
    uncovered: string[]
}
