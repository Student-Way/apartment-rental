import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type as T } from '@sinclair/typebox'
import { ProblemDetails } from '../types.js'
import { Apartment } from '../schemas.js'
import { notFound } from '../errors.js'
import { apartmentSelect } from '../mappers.js'

const favoritesRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.addHook('preHandler', app.requireAuth)

  app.get(
    '/',
    {
      schema: {
        operationId: 'listFavorites',
        tags: ['Favorites'],
        summary: 'Избранные квартиры (сначала добавленные недавно)',
        response: {
          200: T.Object({ items: T.Array(Apartment), total: T.Integer() }),
          401: ProblemDetails,
        },
      },
    },
    async (req) => {
      const rows = await app.prisma.favorite.findMany({
        where: { userId: req.userId },
        orderBy: { createdAt: 'desc' },
        select: { apartment: { select: apartmentSelect } },
      })
      const items = rows.map((r) => r.apartment)
      return { items, total: items.length }
    },
  )

  app.post(
    '/',
    {
      schema: {
        operationId: 'addFavorite',
        tags: ['Favorites'],
        summary: 'Добавить в избранное (повторное добавление безопасно)',
        body: T.Object({ apartmentId: T.String() }),
        response: {
          201: T.Object({ apartmentId: T.String(), createdAt: T.String({ format: 'date-time' }) }),
          401: ProblemDetails,
          404: ProblemDetails,
        },
      },
    },
    async (req, reply) => {
      const { apartmentId } = req.body

      const exists = await app.prisma.apartment.findUnique({
        where: { id: apartmentId },
        select: { id: true },
      })
      if (!exists) throw notFound('Квартира не найдена.')

      const favorite = await app.prisma.favorite.upsert({
        where: { userId_apartmentId: { userId: req.userId, apartmentId } },
        create: { userId: req.userId, apartmentId },
        update: {},
      })

      return reply
        .code(201)
        .send({ apartmentId: favorite.apartmentId, createdAt: favorite.createdAt.toISOString() })
    },
  )

  app.delete(
    '/:apartmentId',
    {
      schema: {
        operationId: 'removeFavorite',
        tags: ['Favorites'],
        summary: 'Убрать из избранного (идемпотентно)',
        params: T.Object({ apartmentId: T.String() }),
        response: { 204: T.Null({ description: 'Удалено' }), 401: ProblemDetails },
      },
    },
    async (req, reply) => {
      await app.prisma.favorite.deleteMany({
        where: { userId: req.userId, apartmentId: req.params.apartmentId },
      })
      return reply.code(204).send(null)
    },
  )
}

export default favoritesRoutes
