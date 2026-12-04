import type { SourceRegistry } from '../schemas/research'

const CITATION_PATTERN = /\[(S-[a-f0-9]{6})\]/g

export function extractCitedSourceIds(markdown: string): string[] {
    const ids = new Set<string>()
    for (const match of markdown.matchAll(CITATION_PATTERN)) {
        const id = match[1]
        if (id) ids.add(id)
    }
    return [...ids]
}

export interface CitationValidation {
    ok: boolean
    cited: string[]
    missing: string[]
    unused: string[]
}

/**
 * Reviewer 后置校验：报告中的每个 [S_id] 必须存在于 sourceRegistry。
 * 注意：这里只校验"引用合法性"，引用是否真实支撑结论需 eval 的 claim-level 抽样评估。
 */
export function validateCitations(
    markdown: string,
    registry: SourceRegistry
): CitationValidation {
    const cited = extractCitedSourceIds(markdown)
    const missing = cited.filter((id) => !(id in registry))
    const unused = Object.keys(registry).filter((id) => !cited.includes(id))
    return {
        ok: cited.length > 0 && missing.length === 0,
        cited,
        missing,
        unused,
    }
}
