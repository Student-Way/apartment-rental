import {
  useEffect,
  useState,
} from 'react';

import {
  addFavorite,
  fetchFavorites,
  removeFavorite,
} from '@/api/favoritesApi';

import { DevMockReset } from '@/components/DevMockReset/DevMockReset';
import { Header } from '@/components/Header/Header';
import { useAuth } from '@/context/AuthContext';
import { ApartmentsPage } from '@/pages/ApartmentsPage/ApartmentsPage';
import { BookingsPage } from '@/pages/BookingsPage/BookingsPage';
import { FavoritesPage } from '@/pages/FavoritesPage/FavoritesPage';
import { HomePage } from '@/pages/HomePage/HomePage';
import { LoginPage } from '@/pages/LoginPage/LoginPage';
import { ProfilePage } from '@/pages/ProfilePage/ProfilePage';
import { RegisterPage } from '@/pages/RegisterPage/RegisterPage';

import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';
import {
  addDays,
  toIsoDate,
} from '@/utils/date';

function getDefaultSearchValues(): SearchFormValues {
  const checkIn = addDays(new Date(), 1);
  const checkOut = addDays(checkIn, 3);

  return {
    city: '',
    checkIn: toIsoDate(checkIn),
    checkOut: toIsoDate(checkOut),
  };
}

function App() {
  const {
    user,
    isAuthenticated,
    isLoading,
    logout,
  } = useAuth();

  const [activeNavId, setActiveNavId] =
    useState('home');

  const [searchValues, setSearchValues] =
    useState<SearchFormValues>(
      getDefaultSearchValues,
    );

  const [favoriteIds, setFavoriteIds] =
    useState<string[]>([]);

  const userId = user?.id ?? null;

  // Избранное хранится на «сервере» (MSW) и привязано к пользователю
  useEffect(() => {
    let isCancelled = false;

    if (!userId) {
      setFavoriteIds([]);
      return;
    }

    async function loadFavorites() {
      try {
        const response = await fetchFavorites();

        if (!isCancelled) {
          setFavoriteIds(
            response.items.map(
              (apartment) => apartment.id,
            ),
          );
        }
      } catch (error) {
        console.error(
          'Не удалось загрузить избранное:',
          error,
        );
      }
    }

    void loadFavorites();

    return () => {
      isCancelled = true;
    };
  }, [userId]);

  function handleNavigate(id: string) {
    if (
      id === 'bookings' &&
      !isAuthenticated
    ) {
      setActiveNavId('login');
      return;
    }

    if (
      id === 'profile' &&
      !isAuthenticated
    ) {
      setActiveNavId('login');
      return;
    }

    setActiveNavId(id);
  }

  function handleSearchChange(
    values: SearchFormValues,
  ) {
    setSearchValues(values);
  }

  function handleSearch() {
    setActiveNavId('apartments');
  }

  function updateFavoriteIds(
    apartmentId: string,
    isFavorite: boolean,
  ) {
    setFavoriteIds((current) => {
      if (isFavorite) {
        return current.includes(apartmentId)
          ? current
          : [...current, apartmentId];
      }

      return current.filter(
        (id) => id !== apartmentId,
      );
    });
  }

  async function handleFavoriteChange(
    apartmentId: string,
    isFavorite: boolean,
  ) {
    if (!isAuthenticated) {
      setActiveNavId('login');
      return;
    }

    // Оптимистичное обновление, откат при ошибке
    updateFavoriteIds(apartmentId, isFavorite);

    try {
      if (isFavorite) {
        await addFavorite(apartmentId);
      } else {
        await removeFavorite(apartmentId);
      }
    } catch (error) {
      console.error(
        'Не удалось обновить избранное:',
        error,
      );

      updateFavoriteIds(apartmentId, !isFavorite);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      setActiveNavId('home');
    } catch (error) {
      console.error(
        'Не удалось выполнить выход:',
        error,
      );
    }
  }

  if (isLoading) {
    return (
      <div>
        <Header
          activeNavId={activeNavId}
          onNavigate={handleNavigate}
          isAuthenticated={false}
          onLogin={() =>
            setActiveNavId('login')
          }
          onRegister={() =>
            setActiveNavId('register')
          }
        />

        <main
          style={{
            minHeight:
              'calc(100vh - 76px)',
            display: 'grid',
            placeItems: 'center',
            background: '#f4f6f8',
          }}
        >
          <strong>
            Загружаем DomRent…
          </strong>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Header
        activeNavId={activeNavId}
        onNavigate={handleNavigate}
        isAuthenticated={
          isAuthenticated
        }
        userName={user?.name}
        onLogin={() =>
          setActiveNavId('login')
        }
        onRegister={() =>
          setActiveNavId('register')
        }
        onLogout={handleLogout}
      />

      {activeNavId === 'home' ? (
        <HomePage
          searchValues={searchValues}
          onSearchChange={
            handleSearchChange
          }
          onSearch={handleSearch}
          onNavigate={handleNavigate}
          favoriteIds={favoriteIds}
          onFavoriteChange={
            handleFavoriteChange
          }
        />
      ) : activeNavId ===
        'apartments' ? (
        <ApartmentsPage
          searchValues={searchValues}
          onSearchChange={
            handleSearchChange
          }
          onNavigate={handleNavigate}
          favoriteIds={favoriteIds}
          onFavoriteChange={
            handleFavoriteChange
          }
        />
      ) : activeNavId ===
        'bookings' ? (
        isAuthenticated ? (
          <BookingsPage
            onNavigate={
              handleNavigate
            }
          />
        ) : (
          <LoginPage
            onNavigate={
              handleNavigate
            }
          />
        )
      ) : activeNavId ===
        'favorites' ? (
        <FavoritesPage
          searchValues={searchValues}
          favoriteIds={favoriteIds}
          onFavoriteChange={
            handleFavoriteChange
          }
          onNavigate={handleNavigate}
        />
      ) : activeNavId ===
        'profile' ? (
        isAuthenticated ? (
          <ProfilePage
            onNavigate={
              handleNavigate
            }
          />
        ) : (
          <LoginPage
            onNavigate={
              handleNavigate
            }
          />
        )
      ) : activeNavId ===
        'login' ? (
        <LoginPage
          onNavigate={handleNavigate}
        />
      ) : activeNavId ===
        'register' ? (
        <RegisterPage
          onNavigate={handleNavigate}
        />
      ) : (
        <HomePage
          searchValues={searchValues}
          onSearchChange={
            handleSearchChange
          }
          onSearch={handleSearch}
          onNavigate={handleNavigate}
          favoriteIds={favoriteIds}
          onFavoriteChange={
            handleFavoriteChange
          }
        />
      )}

      {import.meta.env.DEV ? <DevMockReset /> : null}
    </div>
  );
}

export default App;