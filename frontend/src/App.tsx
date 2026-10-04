import { useState } from 'react';

import { Header } from '@/components/Header/Header';
import { ApartmentsPage } from '@/pages/ApartmentsPage/ApartmentsPage';
import { BookingsPage } from '@/pages/BookingsPage/BookingsPage';
import { FavoritesPage } from '@/pages/FavoritesPage/FavoritesPage';
import { HomePage } from '@/pages/HomePage/HomePage';

import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';

function App() {
  const [activeNavId, setActiveNavId] =
    useState('home');

  const [searchValues, setSearchValues] =
    useState<SearchFormValues>({
      city: 'Москва',
      checkIn: '2026-10-18',
      checkOut: '2026-10-23',
    });

  const [favoriteIds, setFavoriteIds] = useState<number[]>(
    [],
  );

  function handleNavigate(id: string) {
    setActiveNavId(id);
  }

  function handleSearchChange(values: SearchFormValues) {
    setSearchValues(values);
  }

  function handleSearch() {
    setActiveNavId('apartments');
  }

  function handleFavoriteChange(
    apartmentId: number,
    isFavorite: boolean,
  ) {
    setFavoriteIds((current) => {
      if (isFavorite) {
        if (current.includes(apartmentId)) {
          return current;
        }

        return [...current, apartmentId];
      }

      return current.filter(
        (id) => id !== apartmentId,
      );
    });
  }

  return (
    <div>
      <Header
        activeNavId={activeNavId}
        onNavigate={handleNavigate}
      />

      {activeNavId === 'home' ? (
        <HomePage
          searchValues={searchValues}
          onSearchChange={handleSearchChange}
          onSearch={handleSearch}
          onNavigate={handleNavigate}
          favoriteIds={favoriteIds}
          onFavoriteChange={handleFavoriteChange}
        />
      ) : activeNavId === 'apartments' ? (
        <ApartmentsPage
          searchValues={searchValues}
          onSearchChange={handleSearchChange}
          onSearch={handleSearch}
          favoriteIds={favoriteIds}
          onFavoriteChange={handleFavoriteChange}
        />
      ) : activeNavId === 'bookings' ? (
        <BookingsPage onNavigate={handleNavigate} />
      ) : activeNavId === 'favorites' ? (
        <FavoritesPage
          favoriteIds={favoriteIds}
          onFavoriteChange={handleFavoriteChange}
          onNavigate={handleNavigate}
        />
      ) : (
        <HomePage
          searchValues={searchValues}
          onSearchChange={handleSearchChange}
          onSearch={handleSearch}
          onNavigate={handleNavigate}
          favoriteIds={favoriteIds}
          onFavoriteChange={handleFavoriteChange}
        />
      )}
    </div>
  );
}

export default App;