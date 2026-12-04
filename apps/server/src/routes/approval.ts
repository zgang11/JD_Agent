import type { FastifyInstance } from 'fastify'
import * as z from 'zod'

export const ApprovalRequestSchema = z.object({
    approved: z.boolean(),
    feedback: z.string().optional(),
})

export type ApprovalRequest = z.infer<typeof ApprovalRequestSchema>

export async function approvalRoutes(app: FastifyInstance): Promise<void> {
    app.post('/research/:threadId/resume', async (request, reply) => {
        const params = z.object({ threadId: z.string().min(1) }).safeParse(request.params)
        const body = ApprovalRequestSchema.safeParse(request.body)

        if (!params.success || !body.success) {
            return reply.code(400).send({ error: 'invalid_request' })
        }

        // W2：用 Command({ resume: body }) 恢复 interrupt() 挂起的图
        return reply.code(501).send({
            error: 'not_implemented',
            message: 'W2 里程碑：Command({ resume }) 恢复 HITL 中断',
        })
    })
}
