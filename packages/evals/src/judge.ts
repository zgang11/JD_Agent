export interface JudgeInput {
    question: string
    answer: string
    rubric: string
}

export interface JudgeResult {
    score: number
    rationale: string
}

/**
 * LLM-as-a-Judge（W3 实现）：
 * 固定 rubric、temperature 0、同一用例双评取均值，降低评分离散度。
 */
export async function judgeReport(_input: JudgeInput): Promise<JudgeResult> {
    throw new Error('judgeReport 未实现：W3 里程碑')
}
