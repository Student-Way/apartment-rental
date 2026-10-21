export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface Booking {
  id: string;
  apartmentId: string;
  userId: string;
  startDate: string;
  endDate: string;
  guests: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingWithApartment
  extends Booking {
  apartmentTitle: string;
  apartmentCity: string;
  apartmentAddress: string;
  apartmentImageUrl: string;
  pricePerDay: number;
}
