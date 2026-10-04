import { useMemo, useState } from 'react';

import { ApartmentCard } from '@/components/ApartmentCard/ApartmentCard';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentModal } from '@/components/ApartmentModal/ApartmentModal';
import { SearchForm } from '@/components/SearchForm/SearchForm';
import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';
import { apartments } from '@/data/apartments';

import s from './HomePage.module.css';

export interface HomePageProps {
  searchValues: SearchFormValues;
  onSearchChange: (values: SearchFormValues) => void;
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
  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentCardData | null>(null);

  const topRatedApartments = useMemo(() => {
    return [...apartments]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  }, []);

  function handleBook(apartment: ApartmentCardData) {
    setSelectedApartment(null);
    console.log(
      'Выбрана квартира для бронирования:',
      apartment,
    );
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
                Яркий и простой каталог квартир для
                краткосрочной и долгосрочной аренды.
                Выберите город и даты — подходящие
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
                Три варианта с самым высоким рейтингом
              </p>
            </div>

            <button
              type="button"
              className={s.viewAll}
              onClick={() => onNavigate?.('apartments')}
            >
              Смотреть все →
            </button>
          </div>

          <div className={s.cards}>
            {topRatedApartments.map((apartment) => (
              <ApartmentCard
                key={apartment.id}
                apartment={apartment}
                isFavorite={favoriteIds.includes(
                  apartment.id,
                )}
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
        </div>
      </section>

      <ApartmentModal
        apartment={selectedApartment}
        onClose={() => setSelectedApartment(null)}
        onBook={handleBook}
      />
    </main>
  );
}