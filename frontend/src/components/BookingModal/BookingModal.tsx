import { useEffect } from 'react';

import s from './BookingModal.module.css';

interface BookingModalProps {
  open: boolean;
  title: string;
  address: string;
  dates: string;
  guests: string;
  price: string;
  onClose: () => void;
  onCancel?: () => void;
}

export function BookingModal({
  open,
  title,
  address,
  dates,
  guests,
  price,
  onClose,
  onCancel,
}: BookingModalProps) {
  useEffect(() => {
    if (!open) {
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
  }, [open, onClose]);

  if (!open) {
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

        <div className={s.kicker}>Бронирование DomRent</div>

        <h2>{title}</h2>

        <p className={s.address}>{address}</p>

        <div className={s.info}>
          <div>
            <span>Даты</span>
            <strong>{dates}</strong>
          </div>

          <div>
            <span>Гости</span>
            <strong>{guests}</strong>
          </div>

          <div>
            <span>Стоимость</span>
            <strong>{price}</strong>
          </div>
        </div>

        <p className={s.description}>
          Здесь будет подробная информация о бронировании.
          Вы сможете посмотреть даты проживания, количество
          гостей и текущий статус бронирования.
        </p>

        <div className={s.actions}>
          {onCancel ? (
            <button
              type="button"
              className={s.cancelButton}
              onClick={onCancel}
            >
              Отменить бронирование
            </button>
          ) : null}

          <button
            type="button"
            className={s.closeButton}
            onClick={onClose}
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}