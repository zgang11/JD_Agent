export const MAX_REVISIONS = 2

export interface ReviewRoutingInput {
    review?: { ok: boolean }
    revisionCount: number
    maxRevisions?: number
}

/**
 * Reviewer 之后的回边条件：不合格最多重写 MAX_REVISIONS 次，
 * 超过后强制收尾并保留"未覆盖维度"提示，避免无限循环。
 */
export function shouldRevise(input: ReviewRoutingInput): 'revise' | 'finalize' {
    if (!input.review || input.review.ok) return 'finalize'
    const max = input.maxRevisions ?? MAX_REVISIONS
    return input.revisionCount >= max ? 'finalize' : 'revise'
}
