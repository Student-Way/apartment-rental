export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface BookingData {
  id: number;
  apartmentId: number;
  userId: number;
  startDate: string;
  endDate: string;
  status: BookingStatus;
}

export const bookings: BookingData[] = [
  {
    id: 1,
    apartmentId: 1,
    userId: 1,
    startDate: '2026-10-18',
    endDate: '2026-10-23',
    status: 'CONFIRMED',
  },
  {
    id: 2,
    apartmentId: 2,
    userId: 1,
    startDate: '2026-11-02',
    endDate: '2026-11-05',
    status: 'PENDING',
  },
  {
    id: 3,
    apartmentId: 3,
    userId: 1,
    startDate: '2026-09-10',
    endDate: '2026-09-15',
    status: 'COMPLETED',
  },
];