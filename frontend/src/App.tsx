import { useState } from 'react';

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
    useState<SearchFormValues>({
      city: 'Москва',
      checkIn: '2026-10-18',
      checkOut: '2026-10-23',
    });

  const [favoriteIds, setFavoriteIds] =
    useState<number[]>([]);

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

  function handleFavoriteChange(
    apartmentId: number,
    isFavorite: boolean,
  ) {
    setFavoriteIds((current) => {
      if (isFavorite) {
        if (
          current.includes(apartmentId)
        ) {
          return current;
        }

        return [
          ...current,
          apartmentId,
        ];
      }

      return current.filter(
        (id) => id !== apartmentId,
      );
    });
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
          onSearch={handleSearch}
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
    </div>
  );
}

export default App;