import type { ServerResponse } from 'node:http'

/** SSE 响应头初始化（配合 reply.hijack() 使用） */
export function startSse(res: ServerResponse): void {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
    })
    res.flushHeaders()
}

export function writeSse(res: ServerResponse, event: string, data: unknown): void {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

export function endSse(res: ServerResponse): void {
    res.end()
}
