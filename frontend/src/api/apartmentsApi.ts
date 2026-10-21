import { http } from './http';

import type {
  Apartment,
  ApartmentStatus,
} from '@/types/apartment';

export type ApartmentSort =
  | 'popular'
  | 'priceAsc'
  | 'priceDesc';

export interface ApartmentsResponse {
  items: Apartment[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface FetchApartmentsParams {
  page?: number;
  pageSize?: number;
  /** Поиск по названию квартиры (подстрока, без учёта регистра) */
  q?: string;
  city?: string;
  checkIn?: string;
  checkOut?: string;
  minPrice?: number;
  maxPrice?: number;
  minRooms?: number;
  maxRooms?: number;
  guests?: number;
  parking?: boolean;
  status?: ApartmentStatus;
  sort?: ApartmentSort;
}

export interface ApartmentStats {
  total: number;
  availableCount: number;
  minPrice: number | null;
  maxPrice: number | null;
  maxGuests: number;
  cities: string[];
}

function toQueryParams(
  params: FetchApartmentsParams,
) {
  const query: Record<string, string | number> = {};

  Object.entries(params).forEach(([key, value]) => {
    if (
      value === undefined ||
      value === null ||
      value === false
    ) {
      return;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();

      if (trimmed) {
        query[key] = trimmed;
      }

      return;
    }

    query[key] =
      typeof value === 'boolean'
        ? String(value)
        : value;
  });

  return query;
}

export async function fetchApartments(
  params: FetchApartmentsParams = {},
): Promise<ApartmentsResponse> {
  const { data } = await http.get<ApartmentsResponse>(
    '/apartments',
    {
      params: toQueryParams({
        page: 1,
        ...params,
      }),
    },
  );

  return data;
}

export async function fetchApartmentStats(): Promise<ApartmentStats> {
  const { data } = await http.get<ApartmentStats>(
    '/apartments/stats',
  );

  return data;
}

export async function fetchApartment(
  id: string,
): Promise<Apartment> {
  const { data } = await http.get<Apartment>(
    `/apartments/${id}`,
  );

  return data;
}
