import { TavilySearch } from '@langchain/tavily'
import { tool } from 'langchain'
import * as z from 'zod'

/**
 * 联网搜索工具。返回 Tavily 原始 JSON 字符串，由 Researcher 节点解析并注册来源。
 */
export const searchTool = tool(
    async ({ query }) => {
        const client = new TavilySearch({ maxResults: 5 })
        const result = await client.invoke({ query })
        return typeof result === 'string' ? result : JSON.stringify(result)
    },
    {
        name: 'search_web',
        description: '搜索互联网，获取公司背景、岗位要求、面试经验等信息，返回结果 JSON。',
        schema: z.object({
            query: z.string().min(1).describe('搜索关键词'),
        }),
    }
)
