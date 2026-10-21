import { http, HttpResponse } from 'msw';

import { mockApartments } from '@/mocks/data/apartments';
import { hasBookingConflict } from '@/mocks/utils/availability';

import type {
  Apartment,
  ApartmentStatus,
} from '@/types/apartment';

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

const APARTMENT_STATUSES: ApartmentStatus[] = [
  'AVAILABLE',
  'UNAVAILABLE',
  'MAINTENANCE',
];

type SortMode = 'popular' | 'priceAsc' | 'priceDesc';

/** Нормализация для поиска: регистр, пробелы по краям, ё → е. */
function normalizeSearch(value: string) {
  return value
    .trim()
    .toLocaleLowerCase('ru-RU')
    .replace(/ё/g, 'е');
}

function readPositiveInt(
  value: string | null,
  fallback: number,
) {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0
    ? parsed
    : fallback;
}

function readNumber(value: string | null) {
  if (value === null || value.trim() === '') {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

function sortApartments(
  items: Apartment[],
  sort: SortMode,
) {
  const sorted = [...items];

  if (sort === 'priceAsc') {
    sorted.sort(
      (a, b) => a.pricePerDay - b.pricePerDay,
    );
  } else if (sort === 'priceDesc') {
    sorted.sort(
      (a, b) => b.pricePerDay - a.pricePerDay,
    );
  } else {
    sorted.sort((a, b) => b.rating - a.rating);
  }

  return sorted;
}

export const apartmentHandlers = [
  /**
   * GET /api/apartments
   * Query: page, pageSize, q (поиск по названию), city, checkIn, checkOut, minPrice, maxPrice,
   *        minRooms, maxRooms, guests, parking, status, sort
   */
  http.get('/api/apartments', ({ request }) => {
    const { searchParams } = new URL(request.url);

    const pageSize = Math.min(
      readPositiveInt(
        searchParams.get('pageSize'),
        DEFAULT_PAGE_SIZE,
      ),
      MAX_PAGE_SIZE,
    );

    const q = normalizeSearch(
      searchParams.get('q') ?? '',
    );

    const city = normalizeSearch(
      searchParams.get('city') ?? '',
    );

    const checkIn = searchParams.get('checkIn') ?? '';
    const checkOut = searchParams.get('checkOut') ?? '';

    const minPrice = readNumber(searchParams.get('minPrice'));
    const maxPrice = readNumber(searchParams.get('maxPrice'));
    const minRooms = readNumber(searchParams.get('minRooms'));
    const maxRooms = readNumber(searchParams.get('maxRooms'));
    const guests = readNumber(searchParams.get('guests'));
    const parkingOnly =
      searchParams.get('parking') === 'true';

    const statusParam = searchParams.get('status');
    const status = APARTMENT_STATUSES.find(
      (item) => item === statusParam,
    );

    const sortParam = searchParams.get('sort');
    const sort: SortMode =
      sortParam === 'priceAsc' ||
      sortParam === 'priceDesc'
        ? sortParam
        : 'popular';

    let items = mockApartments.filter((apartment) => {
      if (
        q &&
        !normalizeSearch(apartment.title).includes(q)
      ) {
        return false;
      }

      if (
        city &&
        !normalizeSearch(apartment.city).includes(city)
      ) {
        return false;
      }

      if (status && apartment.status !== status) {
        return false;
      }

      if (minPrice !== null && apartment.pricePerDay < minPrice) {
        return false;
      }

      if (maxPrice !== null && apartment.pricePerDay > maxPrice) {
        return false;
      }

      if (minRooms !== null && apartment.rooms < minRooms) {
        return false;
      }

      if (maxRooms !== null && apartment.rooms > maxRooms) {
        return false;
      }

      if (guests !== null && apartment.maxGuests < guests) {
        return false;
      }

      if (parkingOnly && !apartment.hasParking) {
        return false;
      }

      return true;
    });

    if (checkIn && checkOut) {
      items =
        checkOut <= checkIn
          ? []
          : items.filter(
              (apartment) =>
                apartment.status === 'AVAILABLE' &&
                !hasBookingConflict(
                  apartment.id,
                  checkIn,
                  checkOut,
                ),
            );
    }

    items = sortApartments(items, sort);

    const total = items.length;
    const totalPages = Math.max(
      1,
      Math.ceil(total / pageSize),
    );

    const page = Math.min(
      readPositiveInt(searchParams.get('page'), 1),
      totalPages,
    );

    const start = (page - 1) * pageSize;

    return HttpResponse.json({
      items: items.slice(start, start + pageSize),
      page,
      pageSize,
      total,
      totalPages,
    });
  }),

  /**
   * GET /api/apartments/stats — сводка по каталогу
   * (должен быть объявлен раньше /api/apartments/:id).
   */
  http.get('/api/apartments/stats', () => {
    const available = mockApartments.filter(
      (apartment) => apartment.status === 'AVAILABLE',
    );

    const availablePrices = available.map(
      (apartment) => apartment.pricePerDay,
    );

    const allPrices = mockApartments.map(
      (apartment) => apartment.pricePerDay,
    );

    return HttpResponse.json({
      total: mockApartments.length,
      availableCount: available.length,
      minPrice:
        availablePrices.length > 0
          ? Math.min(...availablePrices)
          : null,
      maxPrice:
        allPrices.length > 0
          ? Math.max(...allPrices)
          : null,
      maxGuests: Math.max(
        1,
        ...mockApartments.map(
          (apartment) => apartment.maxGuests,
        ),
      ),
      cities: [
        ...new Set(
          mockApartments.map(
            (apartment) => apartment.city,
          ),
        ),
      ].sort((a, b) => a.localeCompare(b, 'ru-RU')),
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
