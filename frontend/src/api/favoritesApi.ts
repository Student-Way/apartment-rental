import { http } from './http';

import type { Apartment } from '@/types/apartment';

export interface FavoritesResponse {
  items: Apartment[];
  total: number;
}

export interface Favorite {
  apartmentId: string;
  createdAt: string;
}

export async function fetchFavorites(): Promise<FavoritesResponse> {
  const { data } = await http.get<FavoritesResponse>(
    '/favorites',
  );

  return data;
}

export async function addFavorite(
  apartmentId: string,
): Promise<Favorite> {
  const { data } = await http.post<Favorite>(
    '/favorites',
    {
      apartmentId,
    },
  );

  return data;
}

export async function removeFavorite(
  apartmentId: string,
): Promise<void> {
  await http.delete(
    `/favorites/${apartmentId}`,
  );
}
