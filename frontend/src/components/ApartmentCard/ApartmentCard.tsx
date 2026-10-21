import type {
  KeyboardEvent,
  MouseEvent,
} from 'react';

import { ApartmentPhoto } from '@/components/ApartmentPhoto/ApartmentPhoto';
import { getApartmentStatusLabel } from '@/utils/apartmentStatus';

import s from './ApartmentCard.module.css';

import type {
  ApartmentCardData,
} from './apartmentCard.types';

interface ApartmentCardProps {
  apartment: ApartmentCardData;
  isFavorite?: boolean;
  onFavoriteChange?: (
    apartment: ApartmentCardData,
    isFavorite: boolean,
  ) => void;
  onDetails?: (
    apartment: ApartmentCardData,
  ) => void;
}

export function ApartmentCard({
  apartment,
  isFavorite = false,
  onFavoriteChange,
  onDetails,
}: ApartmentCardProps) {
  function handleFavorite(
    event: MouseEvent<HTMLButtonElement>,
  ) {
    event.stopPropagation();

    onFavoriteChange?.(
      apartment,
      !isFavorite,
    );
  }

  function handleDetails() {
    onDetails?.(apartment);
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLElement>,
  ) {
    if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      handleDetails();
    }
  }

  return (
    <article
      className={s.card}
      onClick={handleDetails}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <div className={s.image}>
        <ApartmentPhoto
          src={apartment.image}
          alt={apartment.title}
          className={s.imageContent}
          placeholderClassName={s.imageContent}
        />

        <div className={s.status}>
          {getApartmentStatusLabel(
            apartment.status,
          )}
        </div>

        <button
          type="button"
          className={`${s.favorite} ${
            isFavorite
              ? s.favoriteActive
              : ''
          }`}
          onClick={handleFavorite}
          aria-label={
            isFavorite
              ? 'Удалить квартиру из избранного'
              : 'Добавить квартиру в избранное'
          }
        >
          {isFavorite
            ? '♥'
            : '♡'}
        </button>
      </div>

      <div className={s.body}>
        <div className={s.priceRow}>
          <div className={s.price}>
            {apartment.price.toLocaleString(
              'ru-RU',
            )}{' '}
            ₽
            <span>
              {' '}
              / сутки
            </span>
          </div>

          <div className={s.rating}>
            ★ {apartment.rating}
          </div>
        </div>

        <h3>
          {apartment.title}
        </h3>

        <div className={s.location}>
          {apartment.city} ·{' '}
          {apartment.address}
        </div>

        <div className={s.details}>
          <span>
            {apartment.rooms} комн.
          </span>

          <span>
            {apartment.area} м²
          </span>

          <span>
            до {apartment.guests}{' '}
            гостей
          </span>
        </div>
      </div>
    </article>
  );
}