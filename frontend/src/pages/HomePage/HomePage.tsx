import {
  useEffect,
  useState,
} from 'react';

import {
  fetchApartments,
  fetchApartmentStats,
  type ApartmentStats,
} from '@/api/apartmentsApi';
import { ApartmentCard } from '@/components/ApartmentCard/ApartmentCard';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentModal } from '@/components/ApartmentModal/ApartmentModal';
import { BookingModal } from '@/components/BookingModal/BookingModal';
import { SearchForm } from '@/components/SearchForm/SearchForm';
import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';
import { useBookingFlow } from '@/hooks/useBookingFlow';
import { mapApartmentToCardData } from '@/utils/mapApartmentToCardData';
import { pluralizeRu } from '@/utils/pluralize';

import s from './HomePage.module.css';

export interface HomePageProps {
  searchValues: SearchFormValues;
  onSearchChange: (
    values: SearchFormValues,
  ) => void;
  onSearch: () => void;
  onNavigate?: (id: string) => void;
  favoriteIds: string[];
  onFavoriteChange: (
    apartmentId: string,
    isFavorite: boolean,
  ) => void;
}

export function HomePage({
  searchValues,
  onSearchChange,
  onSearch,
  onNavigate,
  favoriteIds,
  onFavoriteChange,
}: HomePageProps) {
  const [apartments, setApartments] =
    useState<ApartmentCardData[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');

  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentCardData | null>(null);

  const [stats, setStats] =
    useState<ApartmentStats | null>(null);

  const booking = useBookingFlow(onNavigate);

  useEffect(() => {
    let isMounted = true;

    async function loadApartments() {
      try {
        setIsLoading(true);
        setError('');

        const [response, statsResponse] =
          await Promise.all([
            fetchApartments({
              sort: 'popular',
              status: 'AVAILABLE',
              pageSize: 3,
            }),
            fetchApartmentStats(),
          ]);

        const mappedApartments =
          response.items.map(
            mapApartmentToCardData,
          );

        if (!isMounted) {
          return;
        }

        setApartments(mappedApartments);
        setStats(statsResponse);
      } catch (requestError) {
        console.error(
          'Не удалось загрузить квартиры:',
          requestError,
        );

        if (!isMounted) {
          return;
        }

        setError(
          'Не удалось загрузить каталог квартир. Попробуйте обновить страницу.',
        );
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
  }, []);

  // Сервер уже отдаёт топ-3 по рейтингу
  const topRatedApartments = apartments;

  const availableCount =
    stats?.availableCount ?? 0;

  const minPrice = stats?.minPrice ?? null;

  function handleBook(
    apartment: ApartmentCardData,
  ) {
    setSelectedApartment(null);
    booking.startBooking(apartment);
  }

  function handleCreateAccount() {
    onNavigate?.('register');
  }

  return (
    <main>
      <section className={s.hero}>
        <div className={s.container}>
          <div className={s.heroGrid}>
            <div>
              <div className={s.eyebrow}>
                Аренда квартир без лишних хлопот
              </div>

              <h1>
                Найдите место, которое станет{' '}
                <span>вашим.</span>
              </h1>

              <p className={s.heroCopy}>
                Яркий и простой каталог квартир
                для краткосрочной и
                долгосрочной аренды. Выберите
                город и даты — подходящие
                варианты всегда перед глазами.
              </p>

              <SearchForm
                values={searchValues}
                onChange={onSearchChange}
                onSearch={onSearch}
              />
            </div>

            <div className={s.heroVisual}>
              <div className={s.photo} />

              <div className={s.photoLabel}>
                {isLoading || error
                  ? 'квартиры доступны'
                  : `${availableCount} ${pluralizeRu(
                      availableCount,
                      [
                        'квартира доступна',
                        'квартиры доступны',
                        'квартир доступно',
                      ],
                    )}`}
              </div>

              <div className={s.priceTag}>
                <small>от</small>
                <strong>
                  {minPrice !== null
                    ? `${minPrice.toLocaleString('ru-RU')} ₽`
                    : '—'}
                </strong>
                <small>за сутки</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={s.catalog}>
        <div className={s.container}>
          <div className={s.sectionHead}>
            <div>
              <div className={s.sectionKicker}>
                Каталог
              </div>

              <h2>
                Квартиры с высоким рейтингом
              </h2>

              <p>
                Три варианта с самым высоким
                рейтингом
              </p>
            </div>

            <button
              type="button"
              className={s.viewAll}
              onClick={() =>
                onNavigate?.('apartments')
              }
            >
              Смотреть все →
            </button>
          </div>

          {isLoading ? (
            <div className={s.promo}>
              <div>
                <h2>
                  Загружаем квартиры
                </h2>

                <p>
                  Получаем актуальный каталог
                  DomRent.
                </p>
              </div>
            </div>
          ) : error ? (
            <div className={s.promo}>
              <div>
                <h2>
                  Не удалось загрузить
                  каталог
                </h2>

                <p>{error}</p>
              </div>

              <button
                type="button"
                className={s.promoButton}
                onClick={() =>
                  window.location.reload()
                }
              >
                Обновить
              </button>
            </div>
          ) : (
            <div className={s.cards}>
              {topRatedApartments.map(
                (apartment) => (
                  <ApartmentCard
                    key={apartment.id}
                    apartment={apartment}
                    isFavorite={favoriteIds.includes(
                      apartment.id,
                    )}
                    onFavoriteChange={(
                      item,
                      isFavorite,
                    ) =>
                      onFavoriteChange(
                        item.id,
                        isFavorite,
                      )
                    }
                    onDetails={
                      setSelectedApartment
                    }
                  />
                ),
              )}
            </div>
          )}

          {!isLoading && !error ? (
            <div className={s.promo}>
              <div>
                <h2>
                  Готовы найти свою квартиру?
                </h2>

                <p>
                  Создайте аккаунт и управляйте
                  бронированиями в одном месте.
                </p>
              </div>

              <button
                type="button"
                className={s.promoButton}
                onClick={handleCreateAccount}
              >
                Создать аккаунт
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <ApartmentModal
        apartment={selectedApartment}
        onClose={() =>
          setSelectedApartment(null)
        }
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
