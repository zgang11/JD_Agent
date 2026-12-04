import { MemorySaver } from '@langchain/langgraph'
import { createAgent, type CreateAgentParams } from 'langchain'
import { HumanMessage } from '@langchain/core/messages'
import { DEFAULT_MODEL, DEFAULT_THREAD_ID } from '../config/models'

type AgentInvokeInput = Parameters<ReturnType<typeof createAgent>['invoke']>[0]

export interface AgentOptions {
    model?: string
    tools?: CreateAgentParams['tools']
    // W2 起由 server 注入 SQLite/Postgres checkpointer 替换默认值
    checkpointer?: CreateAgentParams['checkpointer']
    responseFormat?: CreateAgentParams['responseFormat']
    threadId?: string
    middleware?: CreateAgentParams['middleware']
}

export interface AgentReply {
    answer: string
    structuredResponse?: unknown
}

/**
 * createAgent 的薄封装：统一 thread 配置与返回值提取。
 * 职责边界：不加载环境变量（由 server/CLI 负责），不承载业务 prompt。
 */
export class Agent {
    private readonly agent: ReturnType<typeof createAgent>
    private readonly threadId: string

    constructor(options: AgentOptions = {}) {
        this.threadId = options.threadId ?? DEFAULT_THREAD_ID
        this.agent = createAgent({
            model: options.model ?? DEFAULT_MODEL,
            tools: options.tools ?? [],
            checkpointer: options.checkpointer ?? new MemorySaver(),
            middleware: options.middleware ?? [],
            // responseFormat 仅在显式传入时透传，避免 createAgent 重载把 undefined 视为已配置
            ...(options.responseFormat !== undefined
                ? { responseFormat: options.responseFormat }
                : {}),
        })
    }

    private async run(question: string, extraState: Record<string, unknown> = {}) {
        // extraState 用于向 invoke 注入 middleware stateSchema 扩展的字段
        const input = {
            messages: [new HumanMessage(question)],
            ...extraState
        } as unknown as AgentInvokeInput

        return this.agent.invoke(
            input,
            { configurable: { thread_id: this.threadId } }
        )
    }

    async ask(question: string, extraState: Record<string, unknown> = {}): Promise<string> {
        const state = await this.run(question, extraState)
        const lastMessage = state.messages.at(-1)
        return String(lastMessage?.content ?? '未获取到结果')
    }

    async askResult(question: string, extraState: Record<string, unknown> = {}): Promise<AgentReply> {
        const state = await this.run(question, extraState)
        const lastMessage = state.messages.at(-1)
        return {
            answer: String(lastMessage?.content ?? '未获取到结果'),
            structuredResponse: (state as { structuredResponse?: unknown }).structuredResponse
        }
    }
}
