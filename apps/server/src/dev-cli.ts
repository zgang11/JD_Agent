import './config'
import { createInterface } from 'node:readline/promises'
import process from 'node:process'
import { Agent, searchTool } from '@jd/agent-core'

const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
})

const agent = new Agent({ tools: [searchTool] })

console.log('JD Agent CLI 已启动（deepseek-flash + Tavily），输入问题回车开始，输入 exit 退出。')

try {
    while (true) {
        const question = (await rl.question('你: ')).trim()

        if (!question) continue
        if (question.toLowerCase() === 'exit') break

        console.log('正在思考...')
        try {
            const answer = await agent.ask(question)
            console.log(`Agent: ${answer}`)
        } catch (error) {
            console.error('对话失败:', error instanceof Error ? error.message : error)
        }
    }
} finally {
    rl.close()
}
