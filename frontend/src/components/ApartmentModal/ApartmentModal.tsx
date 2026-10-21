import { useEffect } from 'react';

import s from './ApartmentModal.module.css';

import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import { ApartmentPhoto } from '@/components/ApartmentPhoto/ApartmentPhoto';
import { getApartmentStatusLabel } from '@/utils/apartmentStatus';

interface ApartmentModalProps {
  apartment: ApartmentCardData | null;
  onClose: () => void;
  onBook?: (apartment: ApartmentCardData) => void;
}

export function ApartmentModal({
  apartment,
  onClose,
  onBook,
}: ApartmentModalProps) {
  useEffect(() => {
    if (!apartment) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [apartment, onClose]);

  if (!apartment) {
    return null;
  }

  return (
    <div className={s.overlay} onMouseDown={onClose}>
      <div
        className={s.modal}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className={s.close}
          onClick={onClose}
          aria-label="Закрыть"
        >
          ×
        </button>

        <div className={s.image}>
          <ApartmentPhoto
            src={apartment.image}
            alt={apartment.title}
            className={s.imageContent}
            placeholderClassName={s.imageContent}
          />

          <div className={s.status}>
            {getApartmentStatusLabel(apartment.status)}
          </div>
        </div>

        <div className={s.content}>
          <div className={s.top}>
            <div>
              <div className={s.kicker}>Квартира DomRent</div>

              <h2>{apartment.title}</h2>

              <div className={s.location}>
                {apartment.city} · {apartment.address}
              </div>
            </div>

            <div className={s.rating}>★ {apartment.rating}</div>
          </div>

          <p className={s.description}>{apartment.description}</p>

          <div className={s.infoGrid}>
            <div>
              <span>Комнаты</span>
              <strong>{apartment.rooms}</strong>
            </div>

            <div>
              <span>Площадь</span>
              <strong>{apartment.area} м²</strong>
            </div>

            <div>
              <span>Гости</span>
              <strong>до {apartment.guests}</strong>
            </div>

            <div>
              <span>Парковка</span>
              <strong>{apartment.parking ? 'Есть' : 'Нет'}</strong>
            </div>
          </div>

          <div className={s.bottom}>
            <div className={s.price}>
              <span>Стоимость</span>

              <strong>
                {apartment.price.toLocaleString('ru-RU')} ₽
                <small> / сутки</small>
              </strong>
            </div>

            <button
              type="button"
              className={s.bookButton}
              onClick={() => onBook?.(apartment)}
            >
              Забронировать
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}