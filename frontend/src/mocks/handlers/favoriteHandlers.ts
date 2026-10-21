import { http, HttpResponse } from 'msw';

import { mockApartments } from '@/mocks/data/apartments';
import { getCurrentMockUser } from '@/mocks/data/auth';
import {
  addMockFavorite,
  getUserFavorites,
  removeMockFavorite,
} from '@/mocks/data/favorites';

import type { Apartment } from '@/types/apartment';

function unauthorized() {
  return HttpResponse.json(
    {
      message: 'Необходимо войти в аккаунт.',
    },
    {
      status: 401,
    },
  );
}

export const favoriteHandlers = [
  /**
   * GET /api/favorites → { items: Apartment[], total }
   */
  http.get('/api/favorites', () => {
    const user = getCurrentMockUser();

    if (!user) {
      return unauthorized();
    }

    const items = getUserFavorites(user.id)
      .map((favorite) =>
        mockApartments.find(
          (apartment) =>
            apartment.id === favorite.apartmentId,
        ),
      )
      .filter(
        (apartment): apartment is Apartment =>
          apartment !== undefined,
      );

    return HttpResponse.json({
      items,
      total: items.length,
    });
  }),

  /**
   * POST /api/favorites { apartmentId } → 201 { apartmentId, createdAt }
   */
  http.post('/api/favorites', async ({ request }) => {
    const user = getCurrentMockUser();

    if (!user) {
      return unauthorized();
    }

    const body = (await request.json()) as {
      apartmentId?: string;
    };

    const apartmentId = body.apartmentId ?? '';

    const apartment = mockApartments.find(
      (item) => item.id === apartmentId,
    );

    if (!apartment) {
      return HttpResponse.json(
        {
          message: 'Квартира не найдена.',
        },
        {
          status: 404,
        },
      );
    }

    const favorite = addMockFavorite(
      user.id,
      apartmentId,
    );

    return HttpResponse.json(
      {
        apartmentId: favorite.apartmentId,
        createdAt: favorite.createdAt,
      },
      {
        status: 201,
      },
    );
  }),

  /**
   * DELETE /api/favorites/:apartmentId → 204
   */
  http.delete(
    '/api/favorites/:apartmentId',
    ({ params }) => {
      const user = getCurrentMockUser();

      if (!user) {
        return unauthorized();
      }

      removeMockFavorite(
        user.id,
        String(params.apartmentId),
      );

      return new HttpResponse(null, {
        status: 204,
      });
    },
  ),
];
