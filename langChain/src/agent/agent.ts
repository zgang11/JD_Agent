import 'dotenv/config'
import { MemorySaver } from '@langchain/langgraph'
// import type { StateDefinitionInit } from '@langchain/langgraph'
import { createAgent, type CreateAgentParams } from 'langchain'
import { HumanMessage } from '@langchain/core/messages'

type AgentInvokeInput = Parameters<ReturnType<typeof createAgent>['invoke']>[0]

export interface AgentOptions {
    model?: string
    maxResults?: number
    threadId?: string
    tools?: CreateAgentParams['tools']
    checkpointer?: CreateAgentParams['checkpointer']
    responseFormat?: CreateAgentParams['responseFormat']
    // stateSchema?: StateDefinitionInit
    middleware?: CreateAgentParams['middleware']
}

export interface AgentReply {
    answer: string
    structuredResponse?: unknown
}

export class Agent {
    private readonly agent: ReturnType<typeof createAgent>
    private readonly threadId: string
    private readonly model: string
    private readonly tools: CreateAgentParams['tools']
    private readonly checkpointer: CreateAgentParams['checkpointer']
    private readonly responseFormat: CreateAgentParams['responseFormat'] = undefined
    // private readonly stateSchema: StateDefinitionInit | undefined = undefined
    private readonly middleware: CreateAgentParams['middleware'] = []

    constructor(options: AgentOptions = {}) {
        this.model = options.model ?? 'deepseek:deepseek-flash'
        this.tools = options.tools ?? []
        this.checkpointer = options.checkpointer ?? new MemorySaver()
        this.responseFormat = options.responseFormat
        // this.stateSchema = options.stateSchema ?? undefined
        this.middleware = options.middleware ?? []

        this.threadId = options.threadId ?? '1'
        this.agent = createAgent({
            model: this.model,
            tools: this.tools,
            checkpointer: this.checkpointer,
            responseFormat: this.responseFormat,
            // stateSchema: this.stateSchema,
            middleware: this.middleware
        })
    }

    private async run(question: string, extraState: Record<string, unknown> = {}) {
        // extraState 用于向 invoke 注入自定义状态字段（如 middleware stateSchema 扩展的字段）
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
