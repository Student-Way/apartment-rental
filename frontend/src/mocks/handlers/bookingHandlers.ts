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
} from '@/mocks/data/bookings';

import type {
  Booking,
  BookingStatus,
} from '@/types/booking';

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
        (booking) => {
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
            pricePerDay:
              apartment?.pricePerDay ?? 0,
          };
        },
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

      const apartment =
        getApartmentBookingData(
          booking.apartmentId,
        );

      return HttpResponse.json({
        ...booking,
        apartmentTitle:
          apartment?.title ??
          'Квартира',
        apartmentCity:
          apartment?.city ?? '',
        apartmentAddress:
          apartment?.address ?? '',
        pricePerDay:
          apartment?.pricePerDay ?? 0,
      });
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

      const hasOverlap =
        mockBookings.some(
          (booking) =>
            booking.apartmentId ===
              apartmentId &&
            isActiveBooking(
              booking.status,
            ) &&
            datesOverlap(
              startDate,
              endDate,
              booking.startDate,
              booking.endDate,
            ),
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
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      };

      mockBookings.push(booking);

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

      return HttpResponse.json(
        booking,
      );
    },
  ),
];