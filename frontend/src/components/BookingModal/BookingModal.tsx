import {
  useEffect,
  useState,
  type FormEvent,
} from 'react';

import { createBooking } from '@/api/bookingsApi';
import type { ApartmentCardData } from '@/components/ApartmentCard/apartmentCard.types';
import type { Booking } from '@/types/booking';
import { getApiErrorMessage } from '@/utils/apiError';
import {
  countNights,
  getTodayIsoDate,
  validateStayDates,
} from '@/utils/date';
import { pluralizeRu } from '@/utils/pluralize';

import s from './BookingModal.module.css';

/**
 * Форма бронирования. Состояние формы инициализируется из props при монтировании,
 * поэтому рендерите с key={apartment?.id}, чтобы форма сбрасывалась для новой квартиры.
 */
interface BookingModalProps {
  apartment: ApartmentCardData | null;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
}

function clampGuests(
  guests: number | undefined,
  maxGuests: number,
) {
  if (!guests || Number.isNaN(guests)) {
    return 1;
  }

  return Math.min(Math.max(1, guests), maxGuests);
}

export function BookingModal({
  apartment,
  initialCheckIn = '',
  initialCheckOut = '',
  initialGuests,
  onClose,
  onBooked,
}: BookingModalProps) {
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(() =>
    clampGuests(initialGuests, apartment?.guests ?? 1),
  );
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const apartmentId = apartment?.id;
  const maxGuests = apartment?.guests ?? 1;

  useEffect(() => {
    if (!apartmentId) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [apartmentId, isSubmitting, onClose]);

  if (!apartment) {
    return null;
  }

  const today = getTodayIsoDate();
  const dateError = validateStayDates(checkIn, checkOut);
  const nights = dateError ? 0 : countNights(checkIn, checkOut);
  const totalPrice = nights * apartment.price;

  function handleClose() {
    if (!isSubmitting) {
      onClose();
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!apartment) {
      return;
    }

    if (dateError) {
      setError(dateError);
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const booking = await createBooking({
        apartmentId: apartment.id,
        startDate: checkIn,
        endDate: checkOut,
        guests,
      });

      onBooked(booking);
    } catch (requestError) {
      console.error(
        'Не удалось создать бронирование:',
        requestError,
      );

      setError(
        getApiErrorMessage(
          requestError,
          'Не удалось создать бронирование. Попробуйте ещё раз.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={s.overlay} onMouseDown={handleClose}>
      <div
        className={s.modal}
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Бронирование: ${apartment.title}`}
      >
        <button
          type="button"
          className={s.close}
          onClick={handleClose}
          aria-label="Закрыть"
          disabled={isSubmitting}
        >
          ×
        </button>

        <div className={s.kicker}>Бронирование DomRent</div>

        <h2>{apartment.title}</h2>

        <p className={s.address}>
          {apartment.city} · {apartment.address}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className={s.fields}>
            <label className={s.field}>
              <span>Заезд</span>

              <input
                type="date"
                value={checkIn}
                min={today}
                onChange={(event) =>
                  setCheckIn(event.target.value)
                }
                disabled={isSubmitting}
                required
              />
            </label>

            <label className={s.field}>
              <span>Выезд</span>

              <input
                type="date"
                value={checkOut}
                min={checkIn || today}
                onChange={(event) =>
                  setCheckOut(event.target.value)
                }
                disabled={isSubmitting}
                required
              />
            </label>

            <label className={s.field}>
              <span>Гости</span>

              <select
                value={guests}
                onChange={(event) =>
                  setGuests(Number(event.target.value))
                }
                disabled={isSubmitting}
              >
                {Array.from(
                  { length: maxGuests },
                  (_, index) => index + 1,
                ).map((count) => (
                  <option key={count} value={count}>
                    {count}{' '}
                    {pluralizeRu(count, [
                      'гость',
                      'гостя',
                      'гостей',
                    ])}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={s.info}>
            <div>
              <span>Ночей</span>
              <strong>{nights || '—'}</strong>
            </div>

            <div>
              <span>За сутки</span>
              <strong>
                {apartment.price.toLocaleString('ru-RU')} ₽
              </strong>
            </div>

            <div>
              <span>Итого</span>
              <strong>
                {nights
                  ? `${totalPrice.toLocaleString('ru-RU')} ₽`
                  : '—'}
              </strong>
            </div>
          </div>

          {error || dateError ? (
            <div className={s.error} role="alert">
              {error || dateError}
            </div>
          ) : (
            <p className={s.description}>
              После отправки бронирование получит статус
              «Ожидает подтверждения». Отменить его можно
              на странице «Бронирования».
            </p>
          )}

          <div className={s.actions}>
            <button
              type="button"
              className={s.secondaryButton}
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Отмена
            </button>

            <button
              type="submit"
              className={s.submitButton}
              disabled={isSubmitting || Boolean(dateError)}
            >
              {isSubmitting
                ? 'Создаём бронирование…'
                : 'Забронировать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
