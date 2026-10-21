import { http } from './http';

import type {
  Booking,
  BookingWithApartment,
} from '@/types/booking';

export interface CreateBookingRequest {
  apartmentId: string;
  startDate: string;
  endDate: string;
  guests: number;
}

export interface BookingsResponse {
  items: BookingWithApartment[];
  total: number;
}

export async function fetchBookings(): Promise<BookingsResponse> {
  const { data } =
    await http.get<BookingsResponse>(
      '/bookings',
    );

  return data;
}

export async function fetchBooking(
  id: string,
): Promise<BookingWithApartment> {
  const { data } =
    await http.get<BookingWithApartment>(
      `/bookings/${id}`,
    );

  return data;
}

export async function createBooking(
  payload: CreateBookingRequest,
): Promise<Booking> {
  const { data } =
    await http.post<Booking>(
      '/bookings',
      payload,
    );

  return data;
}

export async function cancelBooking(
  id: string,
): Promise<Booking> {
  const { data } =
    await http.patch<Booking>(
      `/bookings/${id}`,
      {
        status: 'CANCELLED',
      },
    );

  return data;
}