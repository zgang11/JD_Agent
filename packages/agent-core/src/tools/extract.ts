import { TavilyExtract } from '@langchain/tavily'
import { tool } from 'langchain'
import * as z from 'zod'

/**
 * 网页正文抓取工具（托管抓取，规避自研爬虫的 SSRF 风险）。
 * 仅接受公开 http/https URL；内网地址防护在 W5 安全加固中补齐域名白名单。
 */
export const extractTool = tool(
    async ({ urls }) => {
        const client = new TavilyExtract()
        const result = await client.invoke({ urls })
        return typeof result === 'string' ? result : JSON.stringify(result)
    },
    {
        name: 'extract_web_page',
        description: '抓取指定网页的正文内容，用于提取事实与引用来源。一次最多 3 个 URL。',
        schema: z.object({
            urls: z.array(z.url()).min(1).max(3).describe('要抓取的网页地址'),
        }),
    }
)
