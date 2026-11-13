import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type as T } from '@sinclair/typebox'
import { ProblemDetails } from '../types.js'
import { PublicUser } from '../schemas.js'
import { badRequest, conflict, unauthorized } from '../errors.js'
import { toPublicUser, userSelect } from '../mappers.js'
import { hashPassword, verifyPassword } from '../utils/password.js'

const AuthResponse = T.Object({ user: PublicUser })

const strictLimit = { rateLimit: { max: 10, timeWindow: '1 minute' } }

const normalizeEmail = (email: string) => email.trim().toLowerCase()

function isUniqueViolation(e: unknown) {
  return typeof e === 'object' && e !== null && 'code' in e && e.code === 'P2002'
}

const authRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.post(
    '/register',
    {
      config: strictLimit,
      schema: {
        operationId: 'register',
        tags: ['Auth'],
        summary: 'Регистрация',
        description: 'Создаёт пользователя и сразу открывает сессию (cookie).',
        body: T.Object({
          name: T.String({ minLength: 2, maxLength: 100 }),
          email: T.String({ format: 'email', maxLength: 254 }),
          password: T.String({ minLength: 8, maxLength: 128 }),
        }),
        response: { 201: AuthResponse, 400: ProblemDetails, 409: ProblemDetails },
      },
    },
    async (req, reply) => {
      const name = req.body.name.trim()
      if (name.length < 2) throw badRequest('Проверьте имя, email и пароль.')

      const passwordHash = await hashPassword(req.body.password)

      try {
        const user = await app.prisma.user.create({
          data: { name, email: normalizeEmail(req.body.email), passwordHash },
          select: userSelect,
        })
        app.startSession(reply, user.id)
        return reply.code(201).send({ user: toPublicUser(user) })
      } catch (e) {
        
        if (isUniqueViolation(e)) throw conflict('Пользователь с таким email уже существует.')
        throw e
      }
    },
  )

  app.post(
    '/login',
    {
      config: strictLimit,
      schema: {
        operationId: 'login',
        tags: ['Auth'],
        summary: 'Вход',
        body: T.Object({
          email: T.String({ maxLength: 254 }),
          password: T.String({ maxLength: 128 }),
        }),
        response: { 200: AuthResponse, 401: ProblemDetails },
      },
    },
    async (req, reply) => {
      const found = await app.prisma.user.findUnique({
        where: { email: normalizeEmail(req.body.email) },
      })

      if (!found || !(await verifyPassword(req.body.password, found.passwordHash))) {
        throw unauthorized('Неверный email или пароль.')
      }

      app.startSession(reply, found.id)
      return { user: toPublicUser(found) }
    },
  )

  app.post(
    '/logout',
    {
      schema: {
        operationId: 'logout',
        tags: ['Auth'],
        summary: 'Выход',
        response: { 204: T.Null({ description: 'Сессия завершена' }) },
      },
    },
    async (_req, reply) => {
      app.endSession(reply)
      return reply.code(204).send(null)
    },
  )

  app.get(
    '/me',
    {
      preHandler: app.requireAuth,
      schema: {
        operationId: 'me',
        tags: ['Auth'],
        summary: 'Текущий пользователь',
        response: { 200: AuthResponse, 401: ProblemDetails },
      },
    },
    async (req, reply) => {
      const user = await app.prisma.user.findUnique({
        where: { id: req.userId },
        select: userSelect,
      })

      if (!user) {
        app.endSession(reply)
        throw unauthorized('Пользователь не авторизован.')
      }

      return { user: toPublicUser(user) }
    },
  )
}

export default authRoutes
