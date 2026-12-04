import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'

export function errorHandler(
    error: FastifyError,
    request: FastifyRequest,
    reply: FastifyReply
): FastifyReply {
    request.log.error({ err: error }, 'request failed')

    const statusCode = error.statusCode ?? 500
    return reply.code(statusCode).send({
        error: error.name,
        // 5xx 不向客户端泄露内部细节
        message: statusCode >= 500 ? 'Internal Server Error' : error.message,
    })
}
