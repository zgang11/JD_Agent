import type { FastifyInstance } from 'fastify'
import * as z from 'zod'

export const ResearchRequestSchema = z.object({
    company: z.string().min(1),
    jobTitle: z.string().min(1),
    resumeText: z.string().min(1),
})

export type ResearchRequest = z.infer<typeof ResearchRequestSchema>

export async function researchRoutes(app: FastifyInstance): Promise<void> {
    app.post('/research', async (request, reply) => {
        const parsed = ResearchRequestSchema.safeParse(request.body)
        if (!parsed.success) {
            return reply.code(400).send({
                error: 'invalid_request',
                issues: parsed.error.issues,
            })
        }

        // W1：接入 buildMainGraph 返回结构化报告；W2：升级为 SSE 推送 progress / approval_required / report 事件
        return reply.code(501).send({
            error: 'not_implemented',
            message: 'W1 里程碑：接入 LangGraph 主图后返回带引用的调研报告（W2 升级 SSE）',
        })
    })
}
