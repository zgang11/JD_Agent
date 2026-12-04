/**
 * 模型与结构化输出策略集中配置。
 *
 * deepseek-flash 的模型 profile 未声明 structuredOutput=true，
 * providerStrategy 依赖原生 JSON Schema 输出，会解析失败。
 * 因此本项目结构化输出统一走 toolStrategy(zod)（function calling 模拟）。
 */
export const DEFAULT_MODEL = 'deepseek:deepseek-flash'
export const DEFAULT_THREAD_ID = 'default'
export const STRUCTURED_OUTPUT_MODE = 'tool' as const
