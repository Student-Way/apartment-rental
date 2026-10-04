import { http } from './http';

import type { Apartment } from '@/types/apartment';

export interface ApartmentsResponse {
  items: Apartment[];
  page: number;
  total: number;
}

export async function fetchApartments(
  page = 1,
): Promise<ApartmentsResponse> {
  const { data } = await http.get<ApartmentsResponse>(
    '/apartments',
    {
      params: {
        page,
      },
    },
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