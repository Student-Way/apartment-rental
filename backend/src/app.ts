import Fastify from 'fastify'
import helmet from '@fastify/helmet'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import swagger from '@fastify/swagger'
import { STATUS_CODES } from 'node:http'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { config } from './config.js'
import { ValidationProblem } from './types.js'
import prismaPlugin from './plugins/prisma.js'
import authPlugin from './plugins/auth.js'
import systemRoutes from './routes/system.js'
import authRoutes from './routes/auth.js'
import apartmentsRoutes from './routes/apartments.js'
import bookingsRoutes from './routes/bookings.js'
import favoritesRoutes from './routes/favorites.js'

export async function buildApp() {
  const app = Fastify({
    logger: true,
    trustProxy: true,
    schemaErrorFormatter(errors, dataVar) {
      const msg = errors.map((e) => e.message).filter(Boolean).join('; ') || 'Validation failed'
      return new ValidationProblem(msg, errors, dataVar)
    },
  }).withTypeProvider<TypeBoxTypeProvider>()

  // Инфраструктурные плагины

  await app.register(helmet)

  // Фронтенд ходит с cookie-сессией (axios withCredentials), поэтому credentials: true,
  // а origin обязан быть явным списком — «*» с credentials браузер не принимает.
  await app.register(cors, {
    origin: [/^http:\/\/localhost:\d+$/, ...config.corsOrigins],
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  })

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    enableDraftSpec: true,
    addHeaders: {
      'x-ratelimit-limit': true,
      'x-ratelimit-remaining': true,
      'x-ratelimit-reset': true,
      'retry-after': true,
    },
    errorResponseBuilder(request, ctx) {
      const seconds = Math.ceil(ctx.ttl / 1000)
      const detail = `Слишком много запросов. Повторите через ${seconds} с.`
      return {
        statusCode: 429,
        type: 'about:blank',
        title: 'Too Many Requests',
        status: 429,
        detail,
        message: detail,
        instance: request.url,
      }
    },
  })

  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'Apartment Rental API',
        version: '1.0.0',
        description: 'HTTP-API бронирования квартир. Ошибки — в формате RFC 9457 (Problem Details) + поле message.',
      },
      servers: [{ url: 'http://localhost:3000' }],
      tags: [
        { name: 'Auth', description: 'Регистрация, вход, сессия (cookie)' },
        { name: 'Apartments', description: 'Каталог квартир' },
        { name: 'Bookings', description: 'Бронирования текущего пользователя' },
        { name: 'Favorites', description: 'Избранное' },
        { name: 'System', description: 'Служебные эндпоинты' },
      ],
    },
  })

  await app.register(prismaPlugin)
  await app.register(authPlugin)

  // Глобальные обработчики ошибок

  app.setErrorHandler<Error & { statusCode?: number }>((err, req, reply) => {
    const status = typeof err.statusCode === 'number' && err.statusCode >= 400 ? err.statusCode : 500
    const isValidation = err instanceof ValidationProblem

    if (status >= 500) req.log.error({ err }, 'Unhandled error')

    // Фронтенд показывает пользователю поле message. Детали 5xx наружу не отдаём.
    const detail =
      status >= 500
        ? 'Внутренняя ошибка сервера.'
        : isValidation
          ? 'Проверьте корректность введённых данных.'
          : err.message || 'Unexpected error'

    reply
      .code(status)
      .type('application/problem+json')
      .send({
        type: 'about:blank',
        title: STATUS_CODES[status] ?? 'Error',
        status,
        detail,
        message: detail,
        instance: req.url,
        ...(isValidation ? { errorsText: err.message } : {}),
      })
  })

  app.setNotFoundHandler((request, reply) => {
    const detail = `Route ${request.method} ${request.url} not found`
    reply.code(404).type('application/problem+json').send({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail,
      message: detail,
      instance: request.url,
    })
  })

  // Маршруты API

  await app.register(systemRoutes)
  await app.register(authRoutes, { prefix: '/api/auth' })
  await app.register(apartmentsRoutes, { prefix: '/api/apartments' })
  await app.register(bookingsRoutes, { prefix: '/api/bookings' })
  await app.register(favoritesRoutes, { prefix: '/api/favorites' })

  return app
}

