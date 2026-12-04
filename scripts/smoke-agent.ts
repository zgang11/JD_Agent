/**
 * 一次性冒烟脚本：验证 agent-core 的图构建、Source ID、引用校验、PII 脱敏。
 * 用法：npm run smoke:agent
 */
const { buildMainGraph, researchState } = await import('../packages/agent-core/src/index.ts')
const { createSourceId, toSource } = await import('../packages/agent-core/src/tools/registry.ts')
const { validateCitations } = await import('../packages/agent-core/src/guards/sourceValidator.ts')
const { redactPII } = await import('../packages/agent-core/src/guards/piiRedactor.ts')

let failed = 0
function check(name: string, ok: boolean, detail?: unknown) {
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`, ok ? '' : detail ?? '')
    if (!ok) failed += 1
}

// 1. 主图可构建
const graph = buildMainGraph()
check('buildMainGraph', Boolean(graph))

// 2. 状态字段完整
const fields = Object.keys(researchState)
check('state fields', fields.length > 0, fields)

// 3. Source ID 稳定且格式正确
const id1 = createSourceId('https://example.com/jd')
const id2 = createSourceId('https://example.com/jd')
check('source id stable', id1 === id2 && /^S-[a-f0-9]{6}$/.test(id1), id1)

// 4. 引用校验：注册后应通过，未注册 ID 应被拦截
const registry = {
    [id1]: toSource({ url: 'https://example.com/jd', title: 'JD', snippet: '...' }),
}
const okResult = validateCitations(`结论见 [${id1}]`, registry)
const badResult = validateCitations('结论见 [S-000000]', registry)
check('citation valid', okResult.ok === true, okResult)
check('citation missing detected', badResult.ok === false, badResult)

// 5. PII 脱敏
const redacted = redactPII('联系 13812345678 或 hr@example.com')
check('pii redacted', !redacted.includes('13812345678') && !redacted.includes('hr@example.com'), redacted)

console.log(failed === 0 ? '\n[smoke:agent] 全部通过' : `\n[smoke:agent] ${failed} 项失败`)
process.exit(failed === 0 ? 0 : 1)
