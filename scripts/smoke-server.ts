/**
 * 一次性冒烟脚本：用 app.inject 验证 server 路由注册、参数校验与占位响应。
 * 用法：tsx scripts/smoke-server.ts
 */
process.env.NODE_ENV = 'test'
process.env.DEEPSEEK_API_KEY ??= 'smoke-test-key'
process.env.TAVILY_API_KEY ??= 'smoke-test-key'

const { buildApp } = await import('../apps/server/src/app.ts')

const app = await buildApp()

const health = await app.inject({ method: 'GET', url: '/health' })
console.log('GET /health ->', health.statusCode, health.json())

const badBody = await app.inject({
    method: 'POST',
    url: '/api/research',
    payload: { company: '' },
})
console.log('POST /api/research (invalid) ->', badBody.statusCode)

const validBody = await app.inject({
    method: 'POST',
    url: '/api/research',
    payload: { company: '字节跳动', jobTitle: '前端工程师', resumeText: '3 年 React 经验' },
})
console.log('POST /api/research (valid) ->', validBody.statusCode, validBody.json())

const resume = await app.inject({
    method: 'POST',
    url: '/api/research/thread-1/resume',
    payload: { approved: true },
})
console.log('POST /api/research/:threadId/resume ->', resume.statusCode, resume.json())

const notFound = await app.inject({ method: 'GET', url: '/nope' })
console.log('GET /nope ->', notFound.statusCode, notFound.json())

await app.close()
