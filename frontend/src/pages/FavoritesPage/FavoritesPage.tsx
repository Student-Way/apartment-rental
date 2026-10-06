import { useState } from 'react';

import { ApartmentCard } from '@/components/ApartmentCard/ApartmentCard';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentModal } from '@/components/ApartmentModal/ApartmentModal';
import { apartments } from '@/data/apartments';

import s from './FavoritesPage.module.css';

export interface FavoritesPageProps {
  favoriteIds: number[];
  onFavoriteChange: (
    apartmentId: number,
    isFavorite: boolean,
  ) => void;
  onNavigate?: (id: string) => void;
}

export function FavoritesPage({
  favoriteIds,
  onFavoriteChange,
  onNavigate,
}: FavoritesPageProps) {
  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentCardData | null>(null);

  const favoriteApartments =
    apartments.filter((apartment) =>
      favoriteIds.includes(
        apartment.id,
      ),
    );

  function handleRemoveFavorite(
    apartment: ApartmentCardData,
  ) {
    onFavoriteChange(
      apartment.id,
      false,
    );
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
            <strong>
              {favoriteApartments.length}
            </strong>

            <span>
              {favoriteApartments.length ===
              1
                ? 'квартира'
                : favoriteApartments.length >=
                      2 &&
                    favoriteApartments.length <=
                      4
                  ? 'квартиры'
                  : 'квартир'}
            </span>
          </div>
        </section>

        {favoriteApartments.length >
        0 ? (
          <section className={s.catalog}>
            <div
              className={s.catalogHead}
            >
              <div>
                <h2>
                  Ваши сохранённые квартиры
                </h2>

                <p>
                  Выберите даты прямо на
                  карточке и нажмите
                  «Забронировать».
                </p>
              </div>

              <button
                type="button"
                className={s.clearButton}
                onClick={() => {
                  favoriteApartments.forEach(
                    (apartment) =>
                      handleRemoveFavorite(
                        apartment,
                      ),
                  );
                }}
              >
                Очистить избранное
              </button>
            </div>

            <div className={s.cards}>
              {favoriteApartments.map(
                (apartment) => (
                  <ApartmentCard
                    key={apartment.id}
                    apartment={apartment}
                    isFavorite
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
                    onNavigate={
                      onNavigate
                    }
                  />
                ),
              )}
            </div>
          </section>
        ) : (
          <section className={s.empty}>
            <div className={s.emptyIcon}>
              ♡
            </div>

            <div
              className={s.emptyContent}
            >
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
                onClick={
                  handleFindApartment
                }
              >
                Найти квартиру
              </button>
            </div>
          </section>
        )}

        <section
          className={s.bottomBlock}
        >
          <div>
            <strong>
              Ищете ещё варианты?
            </strong>

            <span>
              Посмотрите весь каталог квартир
              DomRent.
            </span>
          </div>

          <button
            type="button"
            onClick={
              handleFindApartment
            }
          >
            Открыть каталог
          </button>
        </section>
      </div>

      <ApartmentModal
        apartment={selectedApartment}
        onClose={() =>
          setSelectedApartment(null)
        }
      />
    </main>
  );
}