import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { fetchApartments } from '@/api/apartmentsApi';
import { ApartmentCard } from '@/components/ApartmentCard/ApartmentCard';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentModal } from '@/components/ApartmentModal/ApartmentModal';
import { SearchForm } from '@/components/SearchForm/SearchForm';
import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';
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
  const [apartments, setApartments] =
    useState<ApartmentCardData[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');

  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentCardData | null>(null);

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
    checkIn: string,
    checkOut: string,
  ) {
    console.log(
      'Бронирование создано:',
      apartment,
      checkIn,
      checkOut,
    );

    setSelectedApartment(null);

    onNavigate?.('bookings');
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
                    onNavigate={onNavigate}
                    initialCheckIn={
                      searchValues.checkIn
                    }
                    initialCheckOut={
                      searchValues.checkOut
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
        initialCheckIn={
          searchValues.checkIn
        }
        initialCheckOut={
          searchValues.checkOut
        }
        onClose={() =>
          setSelectedApartment(null)
        }
        onBook={handleBook}
        onNavigate={onNavigate}
      />
    </main>
  );
}