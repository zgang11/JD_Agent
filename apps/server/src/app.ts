import Fastify from 'fastify'
import { env } from './config'
import { researchRoutes } from './routes/research'
import { approvalRoutes } from './routes/approval'
import { errorHandler } from './plugins/errorHandler'

/**
 * 组装 Fastify 实例，不启动监听。
 * 供 main.ts 生产启动与测试注入（app.inject）复用。
 */
export async function buildApp() {
    const app = Fastify({ logger: env.NODE_ENV !== 'test' })

    app.setErrorHandler(errorHandler)
    app.get('/health', async () => ({ ok: true, service: 'jd-agent-server' }))

    await app.register(researchRoutes, { prefix: '/api' })
    await app.register(approvalRoutes, { prefix: '/api' })

    return app
}
