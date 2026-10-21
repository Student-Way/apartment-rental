import { mockBookings } from '@/mocks/data/bookings';

import type { BookingStatus } from '@/types/booking';

function datesOverlap(
  requestedStart: string,
  requestedEnd: string,
  bookingStart: string,
  bookingEnd: string,
) {
  return (
    requestedStart < bookingEnd &&
    requestedEnd > bookingStart
  );
}

function isActiveBooking(
  status: BookingStatus,
) {
  return (
    status === 'PENDING' ||
    status === 'CONFIRMED'
  );
}

/**
 * Есть ли у квартиры активное бронирование,
 * пересекающееся с запрошенными датами.
 */
export function hasBookingConflict(
  apartmentId: string,
  startDate: string,
  endDate: string,
) {
  return mockBookings.some(
    (booking) =>
      booking.apartmentId === apartmentId &&
      isActiveBooking(booking.status) &&
      datesOverlap(
        startDate,
        endDate,
        booking.startDate,
        booking.endDate,
      ),
  );
}
