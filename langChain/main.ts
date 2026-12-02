// @ts-ignore Node 24 可直接运行 TypeScript，无需额外安装 @types/node
import { createInterface } from 'node:readline/promises'
import { Agent } from './src/agent/index.ts'
import { tool } from 'langchain'
import * as z from 'zod'
import { MemorySaver } from "@langchain/langgraph";

const nodeProcess = globalThis as unknown as {
    process: { stdin: unknown; stdout: unknown }
}

const getUserInfo = tool(() => 'No user profile on file.', {
    name: 'get_user_info',
    description: 'Look up information about the current user.',
    schema: z.object({}),
})

const checkpointer = new MemorySaver();

// Agent 封装内部默认使用 MemorySaver + threadId '1'，多轮对话会自动保留上下文
const agent = new Agent({
    tools: [getUserInfo],
    checkpointer,
})

const rl = createInterface({
    input: nodeProcess.process.stdin,
    output: nodeProcess.process.stdout
})

console.log('Agent 已启动，输入问题后回车开始对话，输入 exit 退出。')

while (true) {
    const question = (await rl.question('你: ')).trim()

    if (!question) continue

    if (question.toLowerCase() === 'exit') {
        console.log('已退出。')
        break
    }

    console.log('正在思考...')
    try {
        const answer = await agent.ask(question)
        console.log(`Agent: ${answer}`)
    } catch (error) {
        console.error('对话失败:', error instanceof Error ? error.message : error)
    }
}

rl.close()
