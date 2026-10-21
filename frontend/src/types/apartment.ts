export type ApartmentStatus =
  | 'AVAILABLE'
  | 'UNAVAILABLE'
  | 'MAINTENANCE';

export interface Apartment {
  id: string;
  title: string;
  description: string;
  city: string;
  address: string;
  rooms: number;
  area: number;
  maxGuests: number;
  pricePerDay: number;
  status: ApartmentStatus;
  rating: number;
  imageUrl: string;
  hasParking: boolean;
}
