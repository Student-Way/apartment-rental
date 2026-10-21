import {
  useEffect,
  useState,
} from 'react';

import { ApartmentCard } from '@/components/ApartmentCard/ApartmentCard';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentModal } from '@/components/ApartmentModal/ApartmentModal';
import { BookingModal } from '@/components/BookingModal/BookingModal';
import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';
import { fetchFavorites } from '@/api/favoritesApi';
import { useAuth } from '@/context/AuthContext';
import { useBookingFlow } from '@/hooks/useBookingFlow';
import { mapApartmentToCardData } from '@/utils/mapApartmentToCardData';

import s from './FavoritesPage.module.css';

export interface FavoritesPageProps {
  searchValues: SearchFormValues;
  favoriteIds: string[];
  onFavoriteChange: (
    apartmentId: string,
    isFavorite: boolean,
  ) => void;
  onNavigate?: (id: string) => void;
}

export function FavoritesPage({
  searchValues,
  favoriteIds,
  onFavoriteChange,
  onNavigate,
}: FavoritesPageProps) {
  const { isAuthenticated } = useAuth();

  const booking = useBookingFlow(onNavigate);

  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentCardData | null>(null);

  const [apartments, setApartments] =
    useState<ApartmentCardData[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    if (!isAuthenticated) {
      setApartments([]);
      setIsLoading(false);
      return;
    }

    async function loadApartments() {
      try {
        setIsLoading(true);
        setError('');

        const response =
          await fetchFavorites();

        if (!isMounted) {
          return;
        }

        setApartments(
          response.items.map(
            mapApartmentToCardData,
          ),
        );
      } catch (requestError) {
        console.error(
          'Не удалось загрузить квартиры:',
          requestError,
        );

        if (isMounted) {
          setError(
            'Не удалось загрузить избранные квартиры. Попробуйте обновить страницу.',
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadApartments();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  // Список приходит с сервера; фильтр по favoriteIds мгновенно
  // скрывает квартиры, удалённые из избранного на этой странице.
  const favoriteApartments = apartments.filter(
    (apartment) =>
      favoriteIds.includes(apartment.id),
  );

  function handleBook(apartment: ApartmentCardData) {
    setSelectedApartment(null);
    booking.startBooking(apartment);
  }

  function handleRemoveFavorite(
    apartment: ApartmentCardData,
  ) {
    onFavoriteChange(apartment.id, false);
  }

  function handleFindApartment() {
    onNavigate?.('apartments');
  }

  return (
    <main className={s.page}>
      <div className={s.container}>
        <section className={s.hero}>
          <div>
            <div className={s.kicker}>
              Ваш выбор
            </div>

            <h1>Избранное</h1>

            <p>
              Сохранённые квартиры, которые вам
              понравились.
            </p>
          </div>

          <div className={s.count}>
            <strong>{favoriteApartments.length}</strong>

            <span>
              {favoriteApartments.length === 1
                ? 'квартира'
                : favoriteApartments.length >= 2 &&
                    favoriteApartments.length <= 4
                  ? 'квартиры'
                  : 'квартир'}
            </span>
          </div>
        </section>

        {!isAuthenticated ? (
          <section className={s.empty}>
            <div className={s.emptyIcon}>♡</div>

            <div className={s.emptyContent}>
              <h2>
                Войдите, чтобы видеть избранное
              </h2>

              <p>
                Избранные квартиры сохраняются
                в вашем аккаунте и доступны
                с любого устройства.
              </p>

              <button
                type="button"
                className={s.findButton}
                onClick={() =>
                  onNavigate?.('login')
                }
              >
                Войти
              </button>
            </div>
          </section>
        ) : isLoading ? (
          <section className={s.empty}>
            <div className={s.emptyIcon}>…</div>

            <div className={s.emptyContent}>
              <h2>Загружаем избранное</h2>

              <p>
                Получаем актуальные данные
                о сохранённых квартирах.
              </p>
            </div>
          </section>
        ) : error ? (
          <section className={s.empty}>
            <div className={s.emptyIcon}>!</div>

            <div className={s.emptyContent}>
              <h2>
                Не удалось загрузить избранное
              </h2>

              <p>{error}</p>
            </div>
          </section>
        ) : favoriteApartments.length > 0 ? (
          <section className={s.catalog}>
            <div className={s.catalogHead}>
              <div>
                <h2>
                  Ваши сохранённые квартиры
                </h2>

                <p>
                  Нажмите на карточку, чтобы посмотреть
                  подробности.
                </p>
              </div>

              <button
                type="button"
                className={s.clearButton}
                onClick={() => {
                  favoriteApartments.forEach(
                    (apartment) =>
                      handleRemoveFavorite(apartment),
                  );
                }}
              >
                Очистить избранное
              </button>
            </div>

            <div className={s.cards}>
              {favoriteApartments.map((apartment) => (
                <ApartmentCard
                  key={apartment.id}
                  apartment={apartment}
                  isFavorite
                  onFavoriteChange={(item, isFavorite) =>
                    onFavoriteChange(
                      item.id,
                      isFavorite,
                    )
                  }
                  onDetails={setSelectedApartment}
                />
              ))}
            </div>
          </section>
        ) : (
          <section className={s.empty}>
            <div className={s.emptyIcon}>♡</div>

            <div className={s.emptyContent}>
              <h2>
                В избранном пока пусто
              </h2>

              <p>
                Добавляйте понравившиеся квартиры
                нажатием на сердечко. Они появятся
                здесь.
              </p>

              <button
                type="button"
                className={s.findButton}
                onClick={handleFindApartment}
              >
                Найти квартиру
              </button>
            </div>
          </section>
        )}

        <section className={s.bottomBlock}>
          <div>
            <strong>
              Ищете ещё варианты?
            </strong>

            <span>
              Посмотрите весь каталог квартир DomRent.
            </span>
          </div>

          <button
            type="button"
            onClick={handleFindApartment}
          >
            Открыть каталог
          </button>
        </section>
      </div>

      <ApartmentModal
        apartment={selectedApartment}
        onClose={() => setSelectedApartment(null)}
        onBook={handleBook}
      />

      <BookingModal
        key={booking.bookingApartment?.id ?? 'none'}
        apartment={booking.bookingApartment}
        initialCheckIn={searchValues.checkIn}
        initialCheckOut={searchValues.checkOut}
        onClose={booking.closeBooking}
        onBooked={booking.handleBooked}
      />
    </main>
  );
}