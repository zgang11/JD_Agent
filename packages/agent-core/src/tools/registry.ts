import { createHash } from 'node:crypto'
import type { Source, SourceRegistry } from '../schemas/research'

/**
 * 稳定来源 ID：同一 URL 永远得到相同 ID。
 * 并行子图同时写入时无需协调自增计数器，天然幂等。
 */
export function createSourceId(url: string): string {
    const digest = createHash('sha256').update(url).digest('hex')
    return `S-${digest.slice(0, 6)}`
}

export function toSource(input: {
    url: string
    title: string
    snippet: string
    taskId: string
}): Source {
    return {
        id: createSourceId(input.url),
        url: input.url,
        title: input.title,
        snippet: input.snippet,
        taskId: input.taskId,
    }
}

/** 供 state 的 ReducedValue 使用：追加 + 去重（先到先得） */
export function mergeSourceRegistry(
    current: SourceRegistry,
    incoming: SourceRegistry
): SourceRegistry {
    const merged: SourceRegistry = { ...current }
    for (const [id, source] of Object.entries(incoming)) {
        if (!merged[id]) merged[id] = source
    }
    return merged
}
