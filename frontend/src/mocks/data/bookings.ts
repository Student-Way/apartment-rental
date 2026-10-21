import type { Booking } from '@/types/booking';

import {
  loadMockState,
  saveMockState,
} from '@/mocks/utils/storage';

const seedBookings: Booking[] = [
  {
    id: '1',
    apartmentId: '1',
    userId: '1',
    startDate: '2026-10-18',
    endDate: '2026-10-23',
    guests: 2,
    status: 'CONFIRMED',
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  },
  {
    id: '2',
    apartmentId: '2',
    userId: '1',
    startDate: '2026-11-02',
    endDate: '2026-11-05',
    guests: 1,
    status: 'PENDING',
    createdAt: '2026-10-02T12:00:00.000Z',
    updatedAt: '2026-10-02T12:00:00.000Z',
  },
  {
    id: '3',
    apartmentId: '3',
    userId: '1',
    startDate: '2026-09-10',
    endDate: '2026-09-15',
    guests: 4,
    status: 'COMPLETED',
    createdAt: '2026-09-01T09:00:00.000Z',
    updatedAt: '2026-09-15T12:00:00.000Z',
  },
  {
    id: '4',
    apartmentId: '9',
    userId: '2',
    startDate: '2026-10-08',
    endDate: '2026-10-14',
    guests: 5,
    status: 'CONFIRMED',
    createdAt: '2026-09-20T14:00:00.000Z',
    updatedAt: '2026-09-21T09:00:00.000Z',
  },
  {
    id: '5',
    apartmentId: '15',
    userId: '2',
    startDate: '2026-10-24',
    endDate: '2026-10-31',
    guests: 2,
    status: 'PENDING',
    createdAt: '2026-10-05T18:20:00.000Z',
    updatedAt: '2026-10-05T18:20:00.000Z',
  },
  {
    id: '6',
    apartmentId: '11',
    userId: '1',
    startDate: '2026-08-01',
    endDate: '2026-08-05',
    guests: 2,
    status: 'COMPLETED',
    createdAt: '2026-07-10T11:00:00.000Z',
    updatedAt: '2026-08-05T12:00:00.000Z',
  },
  {
    id: '7',
    apartmentId: '4',
    userId: '1',
    startDate: '2026-10-27',
    endDate: '2026-10-30',
    guests: 3,
    status: 'CANCELLED',
    createdAt: '2026-09-28T16:00:00.000Z',
    updatedAt: '2026-10-03T10:15:00.000Z',
  },
  {
    id: '8',
    apartmentId: '17',
    userId: '2',
    startDate: '2026-12-28',
    endDate: '2027-01-05',
    guests: 7,
    status: 'CONFIRMED',
    createdAt: '2026-10-04T09:45:00.000Z',
    updatedAt: '2026-10-04T12:00:00.000Z',
  },
  {
    id: '9',
    apartmentId: '7',
    userId: '2',
    startDate: '2026-10-16',
    endDate: '2026-10-20',
    guests: 2,
    status: 'CONFIRMED',
    createdAt: '2026-10-06T13:30:00.000Z',
    updatedAt: '2026-10-06T15:00:00.000Z',
  },
];

export const mockBookings: Booking[] =
  loadMockState('bookings', seedBookings);

export function persistMockBookings() {
  saveMockState('bookings', mockBookings);
}

export function getNextBookingId() {
  const maxId = mockBookings.reduce(
    (max, booking) =>
      Math.max(max, Number(booking.id) || 0),
    0,
  );

  return String(maxId + 1);
}
