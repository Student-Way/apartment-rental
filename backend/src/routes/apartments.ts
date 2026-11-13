import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type as T } from '@sinclair/typebox'
import type { Prisma } from '../generated/prisma/client.js'
import { ProblemDetails } from '../types.js'
import { Apartment, ApartmentStatus, IsoDate } from '../schemas.js'
import { notFound } from '../errors.js'
import { apartmentSelect } from '../mappers.js'
import { parseIsoDate } from '../utils/dates.js'

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 50

const ListQuery = T.Object({
  page: T.Optional(T.Integer({ minimum: 1 })),
  pageSize: T.Optional(T.Integer({ minimum: 1 })),
  q: T.Optional(T.String({ description: 'Подстрока в названии, без учёта регистра' })),
  city: T.Optional(T.String()),
  checkIn: T.Optional(IsoDate),
  checkOut: T.Optional(IsoDate),
  minPrice: T.Optional(T.Number()),
  maxPrice: T.Optional(T.Number()),
  minRooms: T.Optional(T.Integer()),
  maxRooms: T.Optional(T.Integer()),
  guests: T.Optional(T.Integer()),
  parking: T.Optional(T.Boolean()),
  status: T.Optional(ApartmentStatus),
  sort: T.Optional(T.Union([T.Literal('popular'), T.Literal('priceAsc'), T.Literal('priceDesc')])),
})

const ListResponse = T.Object({
  items: T.Array(Apartment),
  page: T.Integer(),
  pageSize: T.Integer(),
  total: T.Integer(),
  totalPages: T.Integer(),
})

const StatsResponse = T.Object({
  total: T.Integer(),
  availableCount: T.Integer(),
  minPrice: T.Union([T.Number(), T.Null()]),
  maxPrice: T.Union([T.Number(), T.Null()]),
  maxGuests: T.Integer(),
  cities: T.Array(T.String()),
})

function range(min?: number, max?: number) {
  const r: { gte?: number; lte?: number } = {}
  if (min !== undefined) r.gte = min
  if (max !== undefined) r.lte = max
  return Object.keys(r).length > 0 ? r : undefined
}

const apartmentsRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.get(
    '/',
    {
      schema: {
        operationId: 'listApartments',
        tags: ['Apartments'],
        summary: 'Каталог квартир с поиском, фильтрами и пагинацией',
        description:
          'Если заданы обе даты checkIn и checkOut, в выдачу попадают только доступные квартиры без ' +
          'пересекающихся активных броней (PENDING/CONFIRMED). Интервал [checkIn, checkOut): день выезда свободен.',
        querystring: ListQuery,
        response: { 200: ListResponse, 400: ProblemDetails },
      },
    },
    async (req) => {
      const f = req.query
      const pageSize = Math.min(f.pageSize ?? DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE)

      const where: Prisma.ApartmentWhereInput = {}
      if (f.q?.trim()) where.title = { contains: f.q.trim(), mode: 'insensitive' }
      if (f.city?.trim()) where.city = { contains: f.city.trim(), mode: 'insensitive' }
      if (f.status) where.status = f.status
      if (f.parking) where.hasParking = true
      if (f.guests !== undefined) where.maxGuests = { gte: f.guests }

      const price = range(f.minPrice, f.maxPrice)
      if (price) where.pricePerDay = price
      const rooms = range(f.minRooms, f.maxRooms)
      if (rooms) where.rooms = rooms

      if (f.checkIn && f.checkOut) {
        const checkIn = parseIsoDate(f.checkIn)
        const checkOut = parseIsoDate(f.checkOut)

        if (checkOut <= checkIn) {
          return { items: [], page: 1, pageSize, total: 0, totalPages: 1 }
        }

        where.AND = [
          { status: 'AVAILABLE' },
          {
            bookings: {
              none: {
                status: { in: ['PENDING', 'CONFIRMED'] },
                startDate: { lt: checkOut },
                endDate: { gt: checkIn },
              },
            },
          },
        ]
      }

      // id в конце — чтобы порядок при равных значениях был стабильным и страницы не «плыли».
      const orderBy: Prisma.ApartmentOrderByWithRelationInput[] =
        f.sort === 'priceAsc'
          ? [{ pricePerDay: 'asc' }, { id: 'asc' }]
          : f.sort === 'priceDesc'
            ? [{ pricePerDay: 'desc' }, { id: 'asc' }]
            : [{ rating: 'desc' }, { id: 'asc' }]

      const total = await app.prisma.apartment.count({ where })
      const totalPages = Math.max(1, Math.ceil(total / pageSize))
      // Страница за пределами диапазона прижимается к последней, как и в моках фронтенда.
      const page = Math.min(f.page ?? 1, totalPages)

      const items = await app.prisma.apartment.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: apartmentSelect,
      })

      return { items, page, pageSize, total, totalPages }
    },
  )

  // Объявлен до /:id; Fastify и так отдаёт приоритет статическим путям.
  app.get(
    '/stats',
    {
      schema: {
        operationId: 'apartmentStats',
        tags: ['Apartments'],
        summary: 'Сводка по каталогу для фильтров',
        response: { 200: StatsResponse },
      },
    },
    async () => {
      const [all, available, cityRows] = await Promise.all([
        app.prisma.apartment.aggregate({
          _count: { _all: true },
          _max: { pricePerDay: true, maxGuests: true },
        }),
        app.prisma.apartment.aggregate({
          where: { status: 'AVAILABLE' },
          _count: { _all: true },
          _min: { pricePerDay: true },
        }),
        app.prisma.apartment.findMany({ distinct: ['city'], select: { city: true } }),
      ])

      return {
        total: all._count._all,
        availableCount: available._count._all,
        minPrice: available._min.pricePerDay ?? null,
        maxPrice: all._max.pricePerDay ?? null,
        maxGuests: Math.max(1, all._max.maxGuests ?? 1),
        cities: cityRows.map((r) => r.city).sort((a, b) => a.localeCompare(b, 'ru-RU')),
      }
    },
  )

  app.get(
    '/:id',
    {
      schema: {
        operationId: 'getApartment',
        tags: ['Apartments'],
        summary: 'Квартира по id',
        params: T.Object({ id: T.String() }),
        response: { 200: Apartment, 404: ProblemDetails },
      },
    },
    async (req) => {
      const apartment = await app.prisma.apartment.findUnique({
        where: { id: req.params.id },
        select: apartmentSelect,
      })
      if (!apartment) throw notFound('Квартира не найдена')
      return apartment
    },
  )
}

export default apartmentsRoutes
