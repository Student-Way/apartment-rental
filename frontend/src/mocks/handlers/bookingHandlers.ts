import {
  http,
  HttpResponse,
} from 'msw';

import { mockApartments } from '@/mocks/data/apartments';
import {
  getCurrentMockUser,
} from '@/mocks/data/auth';
import {
  getNextBookingId,
  mockBookings,
  persistMockBookings,
} from '@/mocks/data/bookings';
import { getTodayIsoDate } from '@/utils/date';

import { hasBookingConflict } from '@/mocks/utils/availability';

import type {
  Booking,
  BookingStatus,
  BookingWithApartment,
} from '@/types/booking';

function getApartmentBookingData(
  apartmentId: string,
) {
  const apartment =
    mockApartments.find(
      (item) =>
        item.id === apartmentId,
    );

  if (!apartment) {
    return null;
  }

  return apartment;
}

function toBookingWithApartment(
  booking: Booking,
): BookingWithApartment {
  const apartment =
    getApartmentBookingData(
      booking.apartmentId,
    );

  return {
    ...booking,
    apartmentTitle:
      apartment?.title ??
      'Квартира',
    apartmentCity:
      apartment?.city ?? '',
    apartmentAddress:
      apartment?.address ?? '',
    apartmentImageUrl:
      apartment?.imageUrl ?? '',
    pricePerDay:
      apartment?.pricePerDay ?? 0,
  };
}

export const bookingHandlers = [
  http.get(
    '/api/bookings',
    () => {
      const user =
        getCurrentMockUser();

      if (!user) {
        return HttpResponse.json(
          {
            message:
              'Необходимо войти в аккаунт.',
          },
          {
            status: 401,
          },
        );
      }

      const userBookings =
        mockBookings.filter(
          (booking) =>
            booking.userId === user.id,
        );

      const items = userBookings.map(
        toBookingWithApartment,
      );

      return HttpResponse.json({
        items,
        total: items.length,
      });
    },
  ),

  http.get(
    '/api/bookings/:id',
    ({ params }) => {
      const user =
        getCurrentMockUser();

      if (!user) {
        return HttpResponse.json(
          {
            message:
              'Необходимо войти в аккаунт.',
          },
          {
            status: 401,
          },
        );
      }

      const booking =
        mockBookings.find(
          (item) =>
            item.id === params.id,
        );

      if (!booking) {
        return HttpResponse.json(
          {
            message:
              'Бронирование не найдено.',
          },
          {
            status: 404,
          },
        );
      }

      if (
        booking.userId !== user.id
      ) {
        return HttpResponse.json(
          {
            message:
              'Нет доступа к этому бронированию.',
          },
          {
            status: 403,
          },
        );
      }

      return HttpResponse.json(
        toBookingWithApartment(booking),
      );
    },
  ),

  http.post(
    '/api/bookings',
    async ({ request }) => {
      const user =
        getCurrentMockUser();

      if (!user) {
        return HttpResponse.json(
          {
            message:
              'Необходимо войти в аккаунт.',
          },
          {
            status: 401,
          },
        );
      }

      const body =
        (await request.json()) as {
          apartmentId?: string;
          startDate?: string;
          endDate?: string;
          guests?: number;
        };

      const apartmentId =
        body.apartmentId ?? '';

      const startDate =
        body.startDate ?? '';

      const endDate =
        body.endDate ?? '';

      if (
        !apartmentId ||
        !startDate ||
        !endDate
      ) {
        return HttpResponse.json(
          {
            message:
              'Укажите квартиру, дату заезда и дату выезда.',
          },
          {
            status: 400,
          },
        );
      }

      if (startDate < getTodayIsoDate()) {
        return HttpResponse.json(
          {
            message:
              'Дата заезда не может быть раньше сегодняшнего дня.',
          },
          {
            status: 400,
          },
        );
      }

      if (endDate <= startDate) {
        return HttpResponse.json(
          {
            message:
              'Дата выезда должна быть позже даты заезда.',
          },
          {
            status: 400,
          },
        );
      }

      const apartment =
        getApartmentBookingData(
          apartmentId,
        );

      if (!apartment) {
        return HttpResponse.json(
          {
            message:
              'Квартира не найдена.',
          },
          {
            status: 404,
          },
        );
      }

      if (
        apartment.status !==
        'AVAILABLE'
      ) {
        return HttpResponse.json(
          {
            message:
              'Квартира сейчас недоступна для бронирования.',
          },
          {
            status: 409,
          },
        );
      }

      const guests = Number(
        body.guests ?? 1,
      );

      if (
        !Number.isInteger(guests) ||
        guests < 1 ||
        guests > apartment.maxGuests
      ) {
        return HttpResponse.json(
          {
            message: `Количество гостей должно быть от 1 до ${apartment.maxGuests}.`,
          },
          {
            status: 400,
          },
        );
      }

      const hasOverlap =
        hasBookingConflict(
          apartmentId,
          startDate,
          endDate,
        );

      if (hasOverlap) {
        return HttpResponse.json(
          {
            message:
              'Квартира уже забронирована на выбранные даты.',
          },
          {
            status: 409,
          },
        );
      }

      const now =
        new Date().toISOString();

      const booking: Booking = {
        id: getNextBookingId(),
        apartmentId,
        userId: user.id,
        startDate,
        endDate,
        guests,
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      };

      mockBookings.push(booking);
      persistMockBookings();

      return HttpResponse.json(
        booking,
        {
          status: 201,
        },
      );
    },
  ),

  http.patch(
    '/api/bookings/:id',
    async ({
      params,
      request,
    }) => {
      const user =
        getCurrentMockUser();

      if (!user) {
        return HttpResponse.json(
          {
            message:
              'Необходимо войти в аккаунт.',
          },
          {
            status: 401,
          },
        );
      }

      const booking =
        mockBookings.find(
          (item) =>
            item.id === params.id,
        );

      if (!booking) {
        return HttpResponse.json(
          {
            message:
              'Бронирование не найдено.',
          },
          {
            status: 404,
          },
        );
      }

      if (
        booking.userId !== user.id
      ) {
        return HttpResponse.json(
          {
            message:
              'Нет доступа к этому бронированию.',
          },
          {
            status: 403,
          },
        );
      }

      const body =
        (await request.json()) as {
          status?: BookingStatus;
        };

      if (
        body.status !== 'CANCELLED'
      ) {
        return HttpResponse.json(
          {
            message:
              'Сейчас разрешена только отмена бронирования.',
          },
          {
            status: 400,
          },
        );
      }

      if (
        booking.status ===
        'CANCELLED'
      ) {
        return HttpResponse.json(
          booking,
        );
      }

      booking.status = 'CANCELLED';
      booking.updatedAt =
        new Date().toISOString();
      persistMockBookings();

      return HttpResponse.json(
        booking,
      );
    },
  ),
];