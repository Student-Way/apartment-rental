import type { Static } from '@sinclair/typebox'
import type { Prisma } from './generated/prisma/client.js'
import type { BookingStatus } from './schemas.js'
import { formatIsoDate } from './utils/dates.js'

/** Поля квартиры, которые отдаём клиенту (без служебных createdAt/updatedAt). */
export const apartmentSelect = {
  id: true,
  title: true,
  description: true,
  city: true,
  address: true,
  rooms: true,
  area: true,
  maxGuests: true,
  pricePerDay: true,
  status: true,
  rating: true,
  imageUrl: true,
  hasParking: true,
} satisfies Prisma.ApartmentSelect

/** Бронирование + краткие данные квартиры для страницы «Мои бронирования». */
export const bookingInclude = {
  apartment: {
    select: { title: true, city: true, address: true, imageUrl: true, pricePerDay: true },
  },
} satisfies Prisma.BookingInclude

export const userSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect

export function toPublicUser(u: {
  id: string
  name: string
  email: string
  createdAt: Date
  updatedAt: Date
}) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
  }
}

interface BookingRow {
  id: string
  apartmentId: string
  userId: string
  startDate: Date
  endDate: Date
  guests: number
  status: Static<typeof BookingStatus>
  createdAt: Date
  updatedAt: Date
}

/** Даты проживания — 'YYYY-MM-DD', служебные метки — ISO-8601 в UTC. */
export function toBooking(b: BookingRow) {
  return {
    id: b.id,
    apartmentId: b.apartmentId,
    userId: b.userId,
    startDate: formatIsoDate(b.startDate),
    endDate: formatIsoDate(b.endDate),
    guests: b.guests,
    status: b.status,
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  }
}

export function toBookingWithApartment(
  b: BookingRow & {
    apartment: { title: string; city: string; address: string; imageUrl: string; pricePerDay: number }
  },
) {
  return {
    ...toBooking(b),
    apartmentTitle: b.apartment.title,
    apartmentCity: b.apartment.city,
    apartmentAddress: b.apartment.address,
    apartmentImageUrl: b.apartment.imageUrl,
    pricePerDay: b.apartment.pricePerDay,
  }
}
