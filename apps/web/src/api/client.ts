import type { ResearchRequest } from '../types'

export async function startResearch(payload: ResearchRequest): Promise<Response> {
    return fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })
}

export async function resumeResearch(
    threadId: string,
    approved: boolean,
    feedback?: string
): Promise<Response> {
    return fetch(`/api/research/${encodeURIComponent(threadId)}/resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved, feedback }),
    })
}

/**
 * 解析 text/event-stream：按 \n\n 分帧，支持 event / data 字段。
 * 后端 W2 接入 SSE 后推送 progress / approval_required / report / error。
 */
export async function consumeSse(
    response: Response,
    onEvent: (event: string, data: unknown) => void
): Promise<void> {
    if (!response.body) return

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const frames = buffer.split('\n\n')
        buffer = frames.pop() ?? ''

        for (const frame of frames) {
            let event = 'message'
            let data = ''

            for (const line of frame.split('\n')) {
                if (line.startsWith('event:')) event = line.slice(6).trim()
                else if (line.startsWith('data:')) data += line.slice(5).trim()
            }

            if (!data) continue
            try {
                onEvent(event, JSON.parse(data))
            } catch {
                onEvent(event, data)
            }
        }
    }
}
