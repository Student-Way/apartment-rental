import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { bookings } from '@/data/bookings';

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

export function isApartmentAvailable(
  apartment: ApartmentCardData,
  checkIn: string,
  checkOut: string,
) {
  if (!checkIn || !checkOut) {
    return true;
  }

  if (checkOut <= checkIn) {
    return false;
  }

  const apartmentBookings = bookings.filter(
    (booking) =>
      booking.apartmentId === apartment.id &&
      booking.status !== 'CANCELLED',
  );

  return !apartmentBookings.some((booking) =>
    datesOverlap(
      checkIn,
      checkOut,
      booking.startDate,
      booking.endDate,
    ),
  );
}