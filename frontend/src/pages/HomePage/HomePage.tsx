import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { fetchApartments } from '@/api/apartmentsApi';
import { createBooking } from '@/api/bookingsApi';
import { ApartmentCard } from '@/components/ApartmentCard/ApartmentCard';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentModal } from '@/components/ApartmentModal/ApartmentModal';
import { SearchForm } from '@/components/SearchForm/SearchForm';
import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';
import { useAuth } from '@/context/AuthContext';
import { mapApartmentToCardData } from '@/utils/mapApartmentToCardData';

import s from './HomePage.module.css';

export interface HomePageProps {
  searchValues: SearchFormValues;
  onSearchChange: (
    values: SearchFormValues,
  ) => void;
  onSearch: () => void;
  onNavigate?: (id: string) => void;
  favoriteIds: number[];
  onFavoriteChange: (
    apartmentId: number,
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
  const {
    isAuthenticated,
  } = useAuth();

  const [apartments, setApartments] =
    useState<ApartmentCardData[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');

  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentCardData | null>(null);

  const [bookingError, setBookingError] =
    useState('');

  const [isBooking, setIsBooking] =
    useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadApartments() {
      try {
        setIsLoading(true);
        setError('');

        const response =
          await fetchApartments();

        const mappedApartments =
          response.items.map(
            mapApartmentToCardData,
          );

        if (!isMounted) {
          return;
        }

        setApartments(mappedApartments);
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

  const topRatedApartments = useMemo(() => {
    return [...apartments]
      .sort(
        (a, b) => b.rating - a.rating,
      )
      .slice(0, 3);
  }, [apartments]);

  function handleBook(
    apartment: ApartmentCardData,
  ) {
    setBookingError('');

    if (!isAuthenticated) {
      setSelectedApartment(null);
      onNavigate?.('login');
      return;
    }

    if (
      !searchValues.checkIn ||
      !searchValues.checkOut
    ) {
      setBookingError(
        'Сначала выберите даты заезда и выезда.',
      );
      return;
    }

    if (
      searchValues.checkOut <=
      searchValues.checkIn
    ) {
      setBookingError(
        'Дата выезда должна быть позже даты заезда.',
      );
      return;
    }

    async function submitBooking() {
      try {
        setIsBooking(true);
        setBookingError('');

        await createBooking({
          apartmentId: String(
            apartment.id,
          ),
          startDate:
            searchValues.checkIn,
          endDate:
            searchValues.checkOut,
        });

        setSelectedApartment(null);

        onNavigate?.('bookings');
      } catch (requestError) {
        console.error(
          'Не удалось создать бронирование:',
          requestError,
        );

        const message =
          getBookingErrorMessage(
            requestError,
          );

        setBookingError(message);
      } finally {
        setIsBooking(false);
      }
    }

    void submitBooking();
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
                квартиры доступны
              </div>

              <div className={s.priceTag}>
                <small>от</small>
                <strong>3 800 ₽</strong>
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

      {bookingError ? (
        <div
          id="booking-message"
          role="alert"
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 24,
            transform: 'translateX(-50%)',
            zIndex: 1000,
            width: 'min(560px, calc(100% - 32px))',
            padding: '16px 20px',
            background: '#fff',
            border: '2px solid #17202a',
            boxShadow: '6px 6px 0 #17202a',
            fontWeight: 700,
          }}
        >
          {bookingError}
        </div>
      ) : null}

      <ApartmentModal
        apartment={selectedApartment}
        onClose={() => {
          if (!isBooking) {
            setSelectedApartment(null);
          }
        }}
        onBook={handleBook}
      />

      {isBooking ? (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            display: 'grid',
            placeItems: 'center',
            background:
              'rgba(23, 32, 42, 0.35)',
          }}
        >
          <div
            style={{
              padding: '24px 32px',
              background: '#fff',
              border: '2px solid #17202a',
              boxShadow: '6px 6px 0 #17202a',
              fontWeight: 700,
            }}
          >
            Создаём бронирование…
          </div>
        </div>
      ) : null}
    </main>
  );
}

function getBookingErrorMessage(
  error: unknown,
): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response =
      (
        error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        }
      ).response;

    const message =
      response?.data?.message;

    if (message) {
      return message;
    }
  }

  return 'Не удалось создать бронирование. Попробуйте ещё раз.';
}