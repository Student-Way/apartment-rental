import { useState } from 'react';

import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { useAuth } from '@/context/AuthContext';

/**
 * Общий сценарий бронирования для страниц с карточками квартир:
 * гостя отправляем на вход, авторизованному открываем BookingModal,
 * после успешного бронирования переходим на страницу «Бронирования».
 */
export function useBookingFlow(
  onNavigate?: (id: string) => void,
) {
  const { isAuthenticated } = useAuth();

  const [bookingApartment, setBookingApartment] =
    useState<ApartmentCardData | null>(null);

  function startBooking(
    apartment: ApartmentCardData,
  ) {
    if (!isAuthenticated) {
      onNavigate?.('login');
      return;
    }

    setBookingApartment(apartment);
  }

  function closeBooking() {
    setBookingApartment(null);
  }

  function handleBooked() {
    setBookingApartment(null);
    onNavigate?.('bookings');
  }

  return {
    bookingApartment,
    startBooking,
    closeBooking,
    handleBooked,
  };
}
