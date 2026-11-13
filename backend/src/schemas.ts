import { Type as T } from '@sinclair/typebox'

/** Календарная дата без времени: 2026-11-20. */
export const IsoDate = T.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$', examples: ['2026-11-20'] })

export const ApartmentStatus = T.Union(
  [T.Literal('AVAILABLE'), T.Literal('UNAVAILABLE'), T.Literal('MAINTENANCE')],
  { description: 'Статус квартиры' }
)

export const BookingStatus = T.Union(
  [T.Literal('PENDING'), T.Literal('CONFIRMED'), T.Literal('CANCELLED'), T.Literal('COMPLETED')],
  { description: 'Статус бронирования' }
)

export const PublicUser = T.Object({
  id: T.String(),
  name: T.String(),
  email: T.String({ format: 'email' }),
  createdAt: T.String({ format: 'date-time' }),
  updatedAt: T.String({ format: 'date-time' }),
})

export const Apartment = T.Object({
  id: T.String(),
  title: T.String(),
  description: T.String(),
  city: T.String(),
  address: T.String(),
  rooms: T.Integer(),
  area: T.Number(),
  maxGuests: T.Integer(),
  pricePerDay: T.Number(),
  status: ApartmentStatus,
  rating: T.Number(),
  imageUrl: T.String(),
  hasParking: T.Boolean(),
})

export const Booking = T.Object({
  id: T.String(),
  apartmentId: T.String(),
  userId: T.String(),
  startDate: IsoDate,
  endDate: IsoDate,
  guests: T.Integer(),
  status: BookingStatus,
  createdAt: T.String({ format: 'date-time' }),
  updatedAt: T.String({ format: 'date-time' }),
})

export const BookingWithApartment = T.Composite([
  Booking,
  T.Object({
    apartmentTitle: T.String(),
    apartmentCity: T.String(),
    apartmentAddress: T.String(),
    apartmentImageUrl: T.String(),
    pricePerDay: T.Number(),
  }),
])
