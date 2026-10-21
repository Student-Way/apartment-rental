import {
  loadMockState,
  saveMockState,
} from '@/mocks/utils/storage';

interface MockFavorite {
  userId: string;
  apartmentId: string;
  createdAt: string;
}

const seedFavorites: MockFavorite[] = [
  {
    userId: '1',
    apartmentId: '3',
    createdAt: '2026-10-02T10:00:00.000Z',
  },
  {
    userId: '1',
    apartmentId: '15',
    createdAt: '2026-10-03T19:30:00.000Z',
  },
  {
    userId: '2',
    apartmentId: '9',
    createdAt: '2026-09-18T08:00:00.000Z',
  },
];

const mockFavorites: MockFavorite[] =
  loadMockState('favorites', seedFavorites);

function persistMockFavorites() {
  saveMockState('favorites', mockFavorites);
}

export function getUserFavorites(
  userId: string,
): MockFavorite[] {
  return mockFavorites
    .filter(
      (favorite) => favorite.userId === userId,
    )
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
}

export function addMockFavorite(
  userId: string,
  apartmentId: string,
): MockFavorite {
  const existing = mockFavorites.find(
    (favorite) =>
      favorite.userId === userId &&
      favorite.apartmentId === apartmentId,
  );

  if (existing) {
    return existing;
  }

  const favorite: MockFavorite = {
    userId,
    apartmentId,
    createdAt: new Date().toISOString(),
  };

  mockFavorites.push(favorite);
  persistMockFavorites();

  return favorite;
}

export function removeMockFavorite(
  userId: string,
  apartmentId: string,
) {
  const index = mockFavorites.findIndex(
    (favorite) =>
      favorite.userId === userId &&
      favorite.apartmentId === apartmentId,
  );

  if (index === -1) {
    return false;
  }

  mockFavorites.splice(index, 1);
  persistMockFavorites();

  return true;
}
