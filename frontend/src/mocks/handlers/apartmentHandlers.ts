import { http, HttpResponse } from 'msw';

import { mockApartments } from '@/mocks/data/apartments';

export const apartmentHandlers = [
  http.get('/api/apartments', ({ request }) => {
    const url = new URL(request.url);

    const pageParam = Number(
      url.searchParams.get('page') ?? '1',
    );

    const page =
      Number.isInteger(pageParam) && pageParam > 0
        ? pageParam
        : 1;

    return HttpResponse.json({
      items: mockApartments,
      page,
      total: mockApartments.length,
    });
  }),

  http.get('/api/apartments/:id', ({ params }) => {
    const apartment = mockApartments.find(
      (item) => item.id === params.id,
    );

    if (!apartment) {
      return HttpResponse.json(
        {
          message: 'Квартира не найдена',
        },
        {
          status: 404,
        },
      );
    }

    return HttpResponse.json(apartment);
  }),
];