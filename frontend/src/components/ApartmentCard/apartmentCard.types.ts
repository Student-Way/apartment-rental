import type { ApartmentStatus } from '@/types/apartment';

export interface ApartmentCardData {
  id: string;
  title: string;
  city: string;
  address: string;
  rooms: number;
  area: number;
  guests: number;
  price: number;
  rating: number;
  image: string;
  parking: boolean;
  description: string;
  status: ApartmentStatus;
}
