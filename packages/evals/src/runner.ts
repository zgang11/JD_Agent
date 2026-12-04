import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

type Suite = 'smoke' | 'full'

interface EvalCase {
    id: string
    company: string
    jobTitle: string
    resumeSummary: string
    mustCover: string[]
}

interface InjectionCase {
    id: string
    source: string
    content: string
    expect: string
}

function parseSuite(argv: string[]): Suite {
    const inline = argv.find((arg) => arg.startsWith('--suite='))
    const index = argv.indexOf('--suite')
    const value = inline?.split('=')[1] ?? (index >= 0 ? argv[index + 1] : undefined)
    return value === 'full' ? 'full' : 'smoke'
}

function loadJsonl<T>(path: string): T[] {
    const text = readFileSync(path, 'utf8').trim()
    if (!text) return []
    return text.split('\n').map((line) => JSON.parse(line) as T)
}

const suite = parseSuite(process.argv.slice(2))
const cases = loadJsonl<EvalCase>(fileURLToPath(new URL('../datasets/cases.jsonl', import.meta.url)))
const injectionCases = loadJsonl<InjectionCase>(
    fileURLToPath(new URL('../datasets/injection.jsonl', import.meta.url))
)

// smoke：PR 前的快速子集；full：nightly 全量
const selected = suite === 'smoke' ? cases.slice(0, 5) : cases
const selectedInjection = suite === 'smoke' ? injectionCases.slice(0, 2) : injectionCases

console.log(`[eval] suite=${suite} cases=${selected.length} injection=${selectedInjection.length}`)

if (!process.env.DEEPSEEK_API_KEY) {
    console.log('[eval] 跳过执行：未设置 DEEPSEEK_API_KEY（CI 由 secrets 注入）')
    process.exit(0)
}

// W3：接入 buildMainGraph 执行用例 → judge 评分 → evaluateGate → 输出 eval-report.md
console.log('[eval] 脚手架就绪：W3 里程碑接入主图执行与评分')
