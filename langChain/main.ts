// @ts-ignore Node 24 可直接运行 TypeScript，无需额外安装 @types/node
import { createInterface } from 'node:readline/promises'
import { Agent } from './src/agent/index.ts'
import { createMiddleware, providerStrategy, tool } from 'langchain'
import { StateSchema } from '@langchain/langgraph'
import * as z from 'zod'

const nodeProcess = globalThis as unknown as {
    process: { stdin: unknown; stdout: unknown }
}

const getUserInfo = tool(() => 'No user profile on file.', {
    name: 'get_user_info',
    description: 'Look up information about the current user.',
    schema: z.object({}),
})

// 通过 middleware 的 stateSchema 扩展 Agent 状态：invoke 时可直接传入这些字段
// 注意：框架每次 invoke 都用「本次入参」校验 middleware 的必填字段（早于 checkpoint 合并），
// 所以字段声明为 optional，首轮注入后，后续轮次的值由 checkpoint 恢复
const CustomState = new StateSchema({
    userId: z.string().optional(),
    preferences: z.record(z.string(), z.any()).optional(),
})

const stateExtensionMiddleware = createMiddleware({
    name: 'StateExtension',
    stateSchema: CustomState,
    // 每轮模型调用前打印自定义状态，用于验证字段已写入并从 checkpoint 恢复
    beforeModel: (state) => {
        console.log(`[StateExtension] userId=${state.userId} preferences=${JSON.stringify(state.preferences)}`)
        return
    },
})

// 结构化输出：通过 providerStrategy 使用模型原生 JSON Schema 能力
const contactInfoSchema: {
    type: 'object'
    description: string
    properties: Record<string, { type: string; description: string }>
    required: string[]
} = {
    type: 'object',
    description: 'Contact information for a person.',
    properties: {
        name: { type: 'string', description: 'The name of the person' },
        email: { type: 'string', description: 'The email address of the person' },
        phone: { type: 'string', description: 'The phone number of the person' },
    },
    required: ['name', 'email', 'phone'],
}

const agent = new Agent({
    tools: [getUserInfo],
    middleware: [stateExtensionMiddleware],
    responseFormat: providerStrategy(contactInfoSchema)
})

// 自定义状态仅在首轮注入，后续轮次依赖 MemorySaver 从 checkpoint 恢复
const initialCustomState = {
    userId: 'user_123',
    preferences: { theme: 'dark' }
}
let stateInitialized = false

const rl = createInterface({
    input: nodeProcess.process.stdin,
    output: nodeProcess.process.stdout
})

console.log('Agent 已启动，输入问题后回车开始对话（例如：Extract contact info from: John Doe, john@example.com, (555) 123-4567），输入 exit 退出。')

while (true) {
    const question = (await rl.question('你: ')).trim()

    if (!question) continue

    if (question.toLowerCase() === 'exit') {
        console.log('已退出。')
        break
    }

    console.log('正在思考...')
    try {
        const { answer, structuredResponse } = await agent.askResult(question, stateInitialized ? {} : initialCustomState)
        stateInitialized = true
        console.log(`Agent: ${answer}`)
        if (structuredResponse !== undefined) {
            console.log('structuredResponse:', structuredResponse)
        }
    } catch (error) {
        console.error('对话失败:', error instanceof Error ? error.message : error)
    }
}

rl.close()
