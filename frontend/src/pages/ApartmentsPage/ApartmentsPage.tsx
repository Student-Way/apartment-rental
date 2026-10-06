import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { ApartmentCard } from '@/components/ApartmentCard/ApartmentCard';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentModal } from '@/components/ApartmentModal/ApartmentModal';
import { SearchForm } from '@/components/SearchForm/SearchForm';
import type { SearchFormValues } from '@/components/SearchForm/searchForm.types';
import { fetchApartments } from '@/api/apartmentsApi';
import { mapApartmentToCardData } from '@/utils/mapApartmentToCardData';

import s from './ApartmentsPage.module.css';

type Filter =
  | 'Все'
  | '1 комната'
  | '2 комнаты'
  | '3+ комнаты'
  | 'До 5 000 ₽/день'
  | 'С парковкой';

type SortMode =
  | 'popular'
  | 'priceAsc'
  | 'priceDesc';

const filters: Filter[] = [
  'Все',
  '1 комната',
  '2 комнаты',
  '3+ комнаты',
  'До 5 000 ₽/день',
  'С парковкой',
];

export interface ApartmentsPageProps {
  searchValues: SearchFormValues;
  onSearchChange: (
    values: SearchFormValues,
  ) => void;
  onSearch: () => void;
  favoriteIds: number[];
  onFavoriteChange: (
    apartmentId: number,
    isFavorite: boolean,
  ) => void;
  onNavigate?: (id: string) => void;
}

export function ApartmentsPage({
  searchValues,
  onSearchChange,
  onSearch,
  favoriteIds,
  onFavoriteChange,
  onNavigate,
}: ApartmentsPageProps) {
  const [apartments, setApartments] =
    useState<ApartmentCardData[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] = useState('');

  const [activeFilter, setActiveFilter] =
    useState<Filter>('Все');

  const [minPrice, setMinPrice] =
    useState('');

  const [maxPrice, setMaxPrice] =
    useState('');

  const [guests, setGuests] =
    useState('2');

  const [parkingOnly, setParkingOnly] =
    useState(false);

  const [appliedMinPrice, setAppliedMinPrice] =
    useState('');

  const [appliedMaxPrice, setAppliedMaxPrice] =
    useState('');

  const [appliedGuests, setAppliedGuests] =
    useState('2');

  const [appliedParkingOnly, setAppliedParkingOnly] =
    useState(false);

  const [sortMode, setSortMode] =
    useState<SortMode>('popular');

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

  const filteredApartments = useMemo(() => {
    let result = apartments.filter(
      (apartment) => {
        if (searchValues.city.trim()) {
          const requestedCity =
            searchValues.city
              .trim()
              .toLocaleLowerCase(
                'ru-RU',
              );

          const apartmentCity =
            apartment.city.toLocaleLowerCase(
              'ru-RU',
            );

          if (
            !apartmentCity.includes(
              requestedCity,
            )
          ) {
            return false;
          }
        }

        if (
          activeFilter ===
          '1 комната'
        ) {
          return apartment.rooms === 1;
        }

        if (
          activeFilter ===
          '2 комнаты'
        ) {
          return apartment.rooms === 2;
        }

        if (
          activeFilter ===
          '3+ комнаты'
        ) {
          return apartment.rooms >= 3;
        }

        if (
          activeFilter ===
          'До 5 000 ₽/день'
        ) {
          return apartment.price <= 5000;
        }

        if (
          activeFilter ===
          'С парковкой'
        ) {
          return apartment.parking;
        }

        return true;
      },
    );

    const minimumPrice =
      Number(appliedMinPrice);

    const maximumPrice =
      Number(appliedMaxPrice);

    const guestsNumber =
      Number(appliedGuests);

    if (
      appliedMinPrice &&
      !Number.isNaN(minimumPrice)
    ) {
      result = result.filter(
        (apartment) =>
          apartment.price >=
          minimumPrice,
      );
    }

    if (
      appliedMaxPrice &&
      !Number.isNaN(maximumPrice)
    ) {
      result = result.filter(
        (apartment) =>
          apartment.price <=
          maximumPrice,
      );
    }

    if (
      appliedGuests &&
      !Number.isNaN(guestsNumber)
    ) {
      result = result.filter(
        (apartment) =>
          apartment.guests >=
          guestsNumber,
      );
    }

    if (appliedParkingOnly) {
      result = result.filter(
        (apartment) =>
          apartment.parking,
      );
    }

    result = [...result];

    if (sortMode === 'popular') {
      result.sort(
        (a, b) =>
          b.rating - a.rating,
      );
    }

    if (sortMode === 'priceAsc') {
      result.sort(
        (a, b) =>
          a.price - b.price,
      );
    }

    if (sortMode === 'priceDesc') {
      result.sort(
        (a, b) =>
          b.price - a.price,
      );
    }

    return result;
  }, [
    apartments,
    activeFilter,
    appliedMinPrice,
    appliedMaxPrice,
    appliedGuests,
    appliedParkingOnly,
    searchValues.city,
    sortMode,
  ]);

  function handleApplyFilters() {
    setAppliedMinPrice(
      minPrice,
    );

    setAppliedMaxPrice(
      maxPrice,
    );

    setAppliedGuests(
      guests,
    );

    setAppliedParkingOnly(
      parkingOnly,
    );
  }

  function handleResetFilters() {
    setActiveFilter('Все');

    setMinPrice('');
    setMaxPrice('');
    setGuests('2');
    setParkingOnly(false);

    setAppliedMinPrice('');
    setAppliedMaxPrice('');
    setAppliedGuests('');
    setAppliedParkingOnly(false);
  }

  function handleSearch() {
    document
      .getElementById(
        'apartments-catalog',
      )
      ?.scrollIntoView({
        behavior: 'smooth',
      });
  }

  return (
    <main>
      <section className={s.hero}>
        <div className={s.container}>
          <div className={s.heroTop}>
            <div className={s.heroContent}>
              <div className={s.kicker}>
                Каталог DomRent
              </div>

              <h1>
                Квартиры, в которые
                <span>
                  {' '}
                  хочется вернуться.
                </span>
              </h1>

              <p>
                Выберите подходящий вариант
                для короткой поездки или
                долгосрочной аренды.
              </p>
            </div>

            <div className={s.heroPhoto}>
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
                alt="Современная квартира DomRent"
              />

              <div className={s.photoBadge}>
                Подберём вариант
                <strong>
                  под ваши даты
                </strong>
              </div>
            </div>
          </div>

          <SearchForm
            values={searchValues}
            onChange={onSearchChange}
            onSearch={onSearch}
          />
        </div>
      </section>

      <section
        id="apartments-catalog"
        className={s.catalog}
      >
        <div className={s.container}>
          <div className={s.sectionHead}>
            <div>
              <div className={s.sectionKicker}>
                Каталог
              </div>

              <h2>
                Найдите свою квартиру
              </h2>

              <p>
                Сейчас найдено:{' '}
                <strong>
                  {
                    filteredApartments.length
                  }
                </strong>
              </p>
            </div>

            <button
              type="button"
              className={s.sortButton}
              onClick={() => {
                setSortMode(
                  (current) => {
                    if (
                      current ===
                      'popular'
                    ) {
                      return 'priceAsc';
                    }

                    if (
                      current ===
                      'priceAsc'
                    ) {
                      return 'priceDesc';
                    }

                    return 'popular';
                  },
                );
              }}
            >
              {sortMode ===
                'popular' &&
                'По рейтингу ↓'}

              {sortMode ===
                'priceAsc' &&
                'Сначала дешевле ↓'}

              {sortMode ===
                'priceDesc' &&
                'Сначала дороже ↓'}
            </button>
          </div>

          <div className={s.filters}>
            {filters.map(
              (filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`${s.filter} ${
                    activeFilter ===
                    filter
                      ? s.filterActive
                      : ''
                  }`}
                  onClick={() =>
                    setActiveFilter(
                      filter,
                    )
                  }
                >
                  {filter}
                </button>
              ),
            )}
          </div>

          <div className={s.content}>
            <aside className={s.sidebar}>
              <div
                className={
                  s.sidebarTitle
                }
              >
                Фильтры
              </div>

              <label
                className={
                  s.inputLabel
                }
              >
                Цена от

                <input
                  type="number"
                  min="0"
                  placeholder="0 ₽"
                  value={minPrice}
                  onChange={(event) =>
                    setMinPrice(
                      event.target
                        .value,
                    )
                  }
                />
              </label>

              <label
                className={
                  s.inputLabel
                }
              >
                Цена до

                <input
                  type="number"
                  min="0"
                  placeholder="10 000 ₽"
                  value={maxPrice}
                  onChange={(event) =>
                    setMaxPrice(
                      event.target
                        .value,
                    )
                  }
                />
              </label>

              <label
                className={
                  s.inputLabel
                }
              >
                Гостей

                <select
                  value={guests}
                  onChange={(event) =>
                    setGuests(
                      event.target
                        .value,
                    )
                  }
                >
                  <option value="1">
                    1 гость
                  </option>

                  <option value="2">
                    2 гостя
                  </option>

                  <option value="3">
                    3 гостя
                  </option>

                  <option value="4">
                    4 гостя
                  </option>

                  <option value="5">
                    5 гостей
                  </option>

                  <option value="6">
                    6 гостей
                  </option>
                </select>
              </label>

              <label
                className={
                  s.checkbox
                }
              >
                <input
                  type="checkbox"
                  checked={
                    parkingOnly
                  }
                  onChange={(
                    event,
                  ) =>
                    setParkingOnly(
                      event.target
                        .checked,
                    )
                  }
                />

                <span>
                  Только с парковкой
                </span>
              </label>

              <button
                type="button"
                className={
                  s.applyButton
                }
                onClick={
                  handleApplyFilters
                }
              >
                Применить фильтры
              </button>

              <button
                type="button"
                className={
                  s.resetButton
                }
                onClick={
                  handleResetFilters
                }
              >
                Сбросить
              </button>
            </aside>

            <div className={s.results}>
              {isLoading ? (
                <div
                  className={s.empty}
                >
                  <div
                    className={
                      s.emptyIcon
                    }
                  >
                    …
                  </div>

                  <h3>
                    Загружаем квартиры
                  </h3>

                  <p>
                    Получаем актуальный
                    каталог DomRent.
                  </p>
                </div>
              ) : error ? (
                <div
                  className={s.empty}
                >
                  <div
                    className={
                      s.emptyIcon
                    }
                  >
                    !
                  </div>

                  <h3>
                    Не удалось загрузить
                    каталог
                  </h3>

                  <p>{error}</p>
                </div>
              ) : filteredApartments.length >
                0 ? (
                <div
                  className={s.cards}
                >
                  {filteredApartments.map(
                    (apartment) => (
                      <ApartmentCard
                        key={
                          apartment.id
                        }
                        apartment={
                          apartment
                        }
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
                        onNavigate={
                          onNavigate
                        }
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
              ) : (
                <div
                  className={s.empty}
                >
                  <div
                    className={
                      s.emptyIcon
                    }
                  >
                    ⌂
                  </div>

                  <h3>
                    Ничего не нашли
                  </h3>

                  <p>
                    Подходящих квартир
                    по выбранным
                    параметрам нет.
                    Попробуйте изменить
                    фильтры.
                  </p>

                  <button
                    type="button"
                    className={
                      s.emptyButton
                    }
                    onClick={
                      handleResetFilters
                    }
                  >
                    Сбросить фильтры
                  </button>
                </div>
              )}
            </div>
          </div>

          <div
            id="booking-message"
            className={s.infoBlock}
          >
            <div>
              <strong>
                Нужна помощь с выбором?
              </strong>

              <span>
                Менеджер DomRent поможет
                подобрать квартиру под ваши
                даты и количество гостей.
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById(
                    'apartments-catalog',
                  )
                  ?.scrollIntoView({
                    behavior: 'smooth',
                  })
              }
            >
              Смотреть квартиры
            </button>
          </div>
        </div>
      </section>

      <ApartmentModal
        apartment={selectedApartment}
        onClose={() =>
          setSelectedApartment(null)
        }
      />
    </main>
  );
}