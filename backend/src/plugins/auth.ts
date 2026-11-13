import fp from 'fastify-plugin'
import cookie from '@fastify/cookie'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { config } from '../config.js'
import { unauthorized } from '../errors.js'

const COOKIE_NAME = 'sid'

declare module 'fastify' {
  interface FastifyInstance {
    requireAuth: (req: FastifyRequest) => Promise<void>
    startSession: (reply: FastifyReply, userId: string) => void
    endSession: (reply: FastifyReply) => void
  }
  interface FastifyRequest {
    userId: string
  }
}

export default fp(async (app) => {
  await app.register(cookie, { secret: config.cookieSecret })

  const baseOptions = {
    path: '/',
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: config.cookieSameSite,
  } as const

  app.decorateRequest('userId', '')

  app.decorate('startSession', (reply: FastifyReply, userId: string) => {
    const expires = Date.now() + config.sessionTtlSeconds * 1000
    reply.setCookie(COOKIE_NAME, `${userId}.${expires}`, {
      ...baseOptions,
      signed: true,
      maxAge: config.sessionTtlSeconds,
    })
  })

  app.decorate('endSession', (reply: FastifyReply) => {
    reply.clearCookie(COOKIE_NAME, baseOptions)
  })

  app.decorate('requireAuth', async (req: FastifyRequest) => {
    const raw = req.cookies[COOKIE_NAME]
    if (!raw) throw unauthorized()

    const unsigned = req.unsignCookie(raw)
    if (!unsigned.valid || !unsigned.value) throw unauthorized()

    const dot = unsigned.value.lastIndexOf('.')
    const userId = unsigned.value.slice(0, dot)
    const expires = Number(unsigned.value.slice(dot + 1))
    if (dot < 1 || !Number.isFinite(expires) || expires < Date.now()) throw unauthorized()

    req.userId = userId
  })
})
