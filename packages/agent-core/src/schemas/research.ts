import * as z from 'zod'

// ---------- 调研计划 ----------

export const ResearchTaskTypeSchema = z.enum(['company', 'skills', 'interview', 'gap'])
export type ResearchTaskType = z.infer<typeof ResearchTaskTypeSchema>

export const ResearchTaskSchema = z.object({
    id: z.string().min(1),
    type: ResearchTaskTypeSchema,
    question: z.string().min(1),
    queries: z.array(z.string().min(1)).min(1).max(3),
})
export type ResearchTask = z.infer<typeof ResearchTaskSchema>

export const ResearchPlanSchema = z.object({
    goal: z.string().min(1),
    // 上限 6：防止并行子图实例爆炸导致成本与延迟失控
    tasks: z.array(ResearchTaskSchema).min(1).max(6),
})
export type ResearchPlan = z.infer<typeof ResearchPlanSchema>

// ---------- 来源注册表 ----------

/** 稳定 ID：S-<url sha256 前 6 位>，并行写入天然幂等 */
export const SourceIdSchema = z.string().regex(/^S-[a-f0-9]{6}$/)

export const SourceSchema = z.object({
    id: SourceIdSchema,
    url: z.url(),
    title: z.string().min(1),
    snippet: z.string(),
    taskId: z.string().min(1),
})
export type Source = z.infer<typeof SourceSchema>

export const SourceRegistrySchema = z.record(z.string(), SourceSchema)
export type SourceRegistry = z.infer<typeof SourceRegistrySchema>

// ---------- Researcher 产出 ----------

export const ClaimSchema = z.object({
    claim: z.string().min(1),
    sourceIds: z.array(SourceIdSchema).min(1),
})
export type Claim = z.infer<typeof ClaimSchema>

export const ResearchNoteSchema = z.object({
    taskId: z.string().min(1),
    type: ResearchTaskTypeSchema,
    findings: z.array(ClaimSchema),
    summary: z.string(),
})
export type ResearchNote = z.infer<typeof ResearchNoteSchema>

// ---------- Reviewer 校验 ----------

export const ReviewResultSchema = z.object({
    ok: z.boolean(),
    issues: z.array(z.string()),
})
export type ReviewResult = z.infer<typeof ReviewResultSchema>

// ---------- 最终报告 ----------

export const FinalReportSchema = z.object({
    summary: z.string().min(1),
    company: z.object({
        background: z.string(),
        products: z.array(z.string()),
        techStack: z.array(z.string()),
    }),
    role: z.object({
        requirements: z.array(z.string()),
        keywords: z.array(z.string()),
        interviewFocus: z.array(z.string()),
    }),
    gaps: z.array(z.object({
        skill: z.string(),
        level: z.enum(['missing', 'weak', 'ok']),
        suggestion: z.string(),
    })),
    uncovered: z.array(z.string()),
    sources: z.array(SourceSchema),
})
export type FinalReport = z.infer<typeof FinalReportSchema>
