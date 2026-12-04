const PII_PATTERNS: Array<{ pattern: RegExp; replacement: string }> = [
    // 中国大陆手机号
    { pattern: /1[3-9]\d{9}/g, replacement: '[PHONE_REDACTED]' },
    // 邮箱
    { pattern: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, replacement: '[EMAIL_REDACTED]' },
    // 18 位身份证号
    { pattern: /\d{17}[\dXx]/g, replacement: '[ID_REDACTED]' },
]

/**
 * 简历 PII 脱敏：写入 trace、拼接外部检索 query 之前必须调用。
 * 注意：正则脱敏只覆盖常见格式，存储层加密与访问控制属于 W5 安全加固范围。
 */
export function redactPII(text: string): string {
    return PII_PATTERNS.reduce(
        (acc, { pattern, replacement }) => acc.replace(pattern, replacement),
        text
    )
}
