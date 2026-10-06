import type { Booking } from '@/types/booking';

export const mockBookings: Booking[] = [
  {
    id: '1',
    apartmentId: '1',
    userId: '1',
    startDate: '2026-10-18',
    endDate: '2026-10-23',
    status: 'CONFIRMED',
    createdAt:
      '2026-10-01T10:00:00.000Z',
    updatedAt:
      '2026-10-01T10:00:00.000Z',
  },
  {
    id: '2',
    apartmentId: '2',
    userId: '1',
    startDate: '2026-11-02',
    endDate: '2026-11-05',
    status: 'PENDING',
    createdAt:
      '2026-10-02T12:00:00.000Z',
    updatedAt:
      '2026-10-02T12:00:00.000Z',
  },
  {
    id: '3',
    apartmentId: '3',
    userId: '1',
    startDate: '2026-09-10',
    endDate: '2026-09-15',
    status: 'COMPLETED',
    createdAt:
      '2026-09-01T09:00:00.000Z',
    updatedAt:
      '2026-09-15T12:00:00.000Z',
  },
];

let nextBookingId = 4;

export function getNextBookingId() {
  const id = String(nextBookingId);

  nextBookingId += 1;

  return id;
}