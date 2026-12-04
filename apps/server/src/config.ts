import { config as loadEnv } from 'dotenv'
import { fileURLToPath } from 'node:url'
import * as z from 'zod'

// 统一从仓库根目录加载 .env（apps/server/src -> ../../../.env）
loadEnv({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) })

const EnvSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DEEPSEEK_API_KEY: z.string().min(1, '缺少 DEEPSEEK_API_KEY'),
    TAVILY_API_KEY: z.string().min(1, '缺少 TAVILY_API_KEY'),
    PORT: z.coerce.number().int().positive().default(3000),
    AUTH_TOKEN: z.string().optional(),
})

export type Env = z.infer<typeof EnvSchema>

/** 启动即校验：缺密钥直接失败，避免运行到一半才报错 */
export const env: Env = EnvSchema.parse(process.env)
