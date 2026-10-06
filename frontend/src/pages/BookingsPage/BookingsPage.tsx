import {
  useEffect,
  useState,
} from 'react';

import {
  cancelBooking,
  fetchBookings,
} from '@/api/bookingsApi';

import { apartments } from '@/data/apartments';

import type {
  BookingStatus,
  BookingWithApartment,
} from '@/types/booking';

import s from './BookingsPage.module.css';

export interface BookingsPageProps {
  onNavigate?: (id: string) => void;
}

function getStatusLabel(
  status: BookingStatus,
) {
  if (status === 'PENDING') {
    return 'Ожидает подтверждения';
  }

  if (status === 'CONFIRMED') {
    return 'Подтверждено';
  }

  if (status === 'CANCELLED') {
    return 'Отменено';
  }

  return 'Завершено';
}

function formatDate(date: string) {
  const [year, month, day] =
    date.split('-');

  if (!year || !month || !day) {
    return date;
  }

  return `${day}.${month}.${year}`;
}

function calculateDays(
  startDate: string,
  endDate: string,
) {
  const start = new Date(
    `${startDate}T00:00:00`,
  );

  const end = new Date(
    `${endDate}T00:00:00`,
  );

  const difference =
    end.getTime() - start.getTime();

  return Math.max(
    1,
    Math.round(
      difference /
        (1000 * 60 * 60 * 24),
    ),
  );
}

function formatPrice(
  price: number,
) {
  return price.toLocaleString(
    'ru-RU',
  );
}

function getApartmentImage(
  apartmentId: string,
) {
  const apartment = apartments.find(
    (item) =>
      String(item.id) ===
      String(apartmentId),
  );

  return apartment?.image ?? '';
}

export function BookingsPage({
  onNavigate,
}: BookingsPageProps) {
  const [bookings, setBookings] =
    useState<BookingWithApartment[]>(
      [],
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [cancelingId, setCancelingId] =
    useState<string | null>(null);

  const [actionError, setActionError] =
    useState('');

  async function loadBookings() {
    try {
      setIsLoading(true);
      setError('');

      const response =
        await fetchBookings();

      setBookings(response.items);
    } catch (requestError) {
      console.error(
        'Не удалось загрузить бронирования:',
        requestError,
      );

      setError(
        'Не удалось загрузить бронирования. Попробуйте обновить страницу.',
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadBookings();
  }, []);

  async function handleCancel(
    booking: BookingWithApartment,
  ) {
    const shouldCancel =
      window.confirm(
        `Отменить бронирование «${booking.apartmentTitle}»?`,
      );

    if (!shouldCancel) {
      return;
    }

    try {
      setCancelingId(booking.id);
      setActionError('');

      const updatedBooking =
        await cancelBooking(
          booking.id,
        );

      setBookings((current) =>
        current.map((item) =>
          item.id ===
          updatedBooking.id
            ? {
                ...item,
                status:
                  updatedBooking.status,
                updatedAt:
                  updatedBooking.updatedAt,
              }
            : item,
        ),
      );
    } catch (requestError) {
      console.error(
        'Не удалось отменить бронирование:',
        requestError,
      );

      setActionError(
        'Не удалось отменить бронирование. Попробуйте ещё раз.',
      );
    } finally {
      setCancelingId(null);
    }
  }

  function handleFindApartment() {
    onNavigate?.('apartments');
  }

  if (isLoading) {
    return (
      <main className={s.page}>
        <div className={s.container}>
          <section className={s.hero}>
            <div>
              <div className={s.kicker}>
                Ваши поездки
              </div>

              <h1>
                Бронирования
              </h1>

              <p>
                Загружаем ваши бронирования…
              </p>
            </div>
          </section>

          <section className={s.loading}>
            <div
              className={s.loadingIcon}
            >
              …
            </div>

            <div>
              <h2>
                Загружаем данные
              </h2>

              <p>
                Получаем актуальную
                информацию о ваших
                бронированиях.
              </p>
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className={s.page}>
        <div className={s.container}>
          <section className={s.hero}>
            <div>
              <div className={s.kicker}>
                Ваши поездки
              </div>

              <h1>
                Бронирования
              </h1>

              <p>
                Здесь находятся ваши
                текущие и завершённые
                поездки.
              </p>
            </div>
          </section>

          <section className={s.empty}>
            <div className={s.emptyIcon}>
              !
            </div>

            <div
              className={
                s.emptyContent
              }
            >
              <h2>
                Не удалось загрузить
                бронирования
              </h2>

              <p>{error}</p>

              <button
                type="button"
                className={
                  s.primaryButton
                }
                onClick={() =>
                  void loadBookings()
                }
              >
                Повторить
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className={s.page}>
      <div className={s.container}>
        <section className={s.hero}>
          <div>
            <div className={s.kicker}>
              Ваши поездки
            </div>

            <h1>
              Бронирования
            </h1>

            <p>
              Здесь находятся ваши
              текущие и завершённые
              поездки.
            </p>
          </div>

          <div className={s.count}>
            <strong>
              {bookings.length}
            </strong>

            <span>
              {bookings.length === 1
                ? 'бронирование'
                : bookings.length >= 2 &&
                    bookings.length <= 4
                  ? 'бронирования'
                  : 'бронирований'}
            </span>
          </div>
        </section>

        {actionError ? (
          <div
            className={s.actionError}
            role="alert"
          >
            {actionError}
          </div>
        ) : null}

        {bookings.length === 0 ? (
          <section className={s.empty}>
            <div className={s.emptyIcon}>
              ♡
            </div>

            <div
              className={
                s.emptyContent
              }
            >
              <h2>
                Бронирований пока нет
              </h2>

              <p>
                Найдите подходящую квартиру
                и забронируйте её на нужные
                даты.
              </p>

              <button
                type="button"
                className={
                  s.primaryButton
                }
                onClick={
                  handleFindApartment
                }
              >
                Найти квартиру
              </button>
            </div>
          </section>
        ) : (
          <section className={s.listSection}>
            <div className={s.sectionHead}>
              <div>
                <div
                  className={
                    s.sectionKicker
                  }
                >
                  Мои поездки
                </div>

                <h2>
                  Ваши бронирования
                </h2>
              </div>

              <button
                type="button"
                className={
                  s.secondaryButton
                }
                onClick={
                  handleFindApartment
                }
              >
                Найти ещё квартиру
              </button>
            </div>

            <div className={s.list}>
              {bookings.map(
                (booking) => {
                  const days =
                    calculateDays(
                      booking.startDate,
                      booking.endDate,
                    );

                  const totalPrice =
                    days *
                    booking.pricePerDay;

                  const canCancel =
                    booking.status ===
                      'PENDING' ||
                    booking.status ===
                      'CONFIRMED';

                  const image =
                    getApartmentImage(
                      booking.apartmentId,
                    );

                  return (
                    <article
                      key={booking.id}
                      className={s.booking}
                    >
                      <div
                        className={
                          s.bookingImage
                        }
                      >
                        {image ? (
                          <img
                            src={image}
                            alt={
                              booking.apartmentTitle
                            }
                          />
                        ) : (
                          <div
                            className={
                              s.imagePlaceholder
                            }
                          >
                            Фото квартиры
                          </div>
                        )}
                      </div>

                      <div
                        className={
                          s.bookingContent
                        }
                      >
                        <div
                          className={
                            s.bookingTop
                          }
                        >
                          <div>
                            <div
                              className={
                                s.bookingId
                              }
                            >
                              Бронирование №
                              {booking.id}
                            </div>

                            <h3>
                              {
                                booking.apartmentTitle
                              }
                            </h3>
                          </div>

                          <div
                            className={`${s.status} ${
                              booking.status ===
                              'CANCELLED'
                                ? s.statusCancelled
                                : booking.status ===
                                    'COMPLETED'
                                  ? s.statusCompleted
                                  : s.statusActive
                            }`}
                          >
                            {getStatusLabel(
                              booking.status,
                            )}
                          </div>
                        </div>

                        <div
                          className={
                            s.bookingDetails
                          }
                        >
                          <div
                            className={
                              s.detail
                            }
                          >
                            <span>
                              Адрес
                            </span>

                            <strong>
                              {
                                booking.apartmentCity
                              }
                              {' · '}
                              {
                                booking.apartmentAddress
                              }
                            </strong>
                          </div>

                          <div
                            className={
                              s.detail
                            }
                          >
                            <span>
                              Заезд
                            </span>

                            <strong>
                              {formatDate(
                                booking.startDate,
                              )}
                            </strong>
                          </div>

                          <div
                            className={
                              s.detail
                            }
                          >
                            <span>
                              Выезд
                            </span>

                            <strong>
                              {formatDate(
                                booking.endDate,
                              )}
                            </strong>
                          </div>

                          <div
                            className={
                              s.detail
                            }
                          >
                            <span>
                              Длительность
                            </span>

                            <strong>
                              {days}{' '}
                              {days === 1
                                ? 'день'
                                : days >= 2 &&
                                    days <= 4
                                  ? 'дня'
                                  : 'дней'}
                            </strong>
                          </div>
                        </div>

                        <details
                          className={
                            s.moreDetails
                          }
                        >
                          <summary>
                            Подробнее
                          </summary>

                          <div
                            className={
                              s.moreDetailsContent
                            }
                          >
                            <div>
                              <span>
                                Номер
                                бронирования
                              </span>

                              <strong>
                                №{booking.id}
                              </strong>
                            </div>

                            <div>
                              <span>
                                Квартира
                              </span>

                              <strong>
                                {
                                  booking.apartmentTitle
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                Стоимость
                                за сутки
                              </span>

                              <strong>
                                {formatPrice(
                                  booking.pricePerDay,
                                )}{' '}
                                ₽
                              </strong>
                            </div>

                            <div>
                              <span>
                                Всего
                              </span>

                              <strong>
                                {formatPrice(
                                  totalPrice,
                                )}{' '}
                                ₽
                              </strong>
                            </div>
                          </div>
                        </details>

                        <div
                          className={
                            s.bookingBottom
                          }
                        >
                          <div
                            className={
                              s.total
                            }
                          >
                            <span>
                              Стоимость
                            </span>

                            <strong>
                              {formatPrice(
                                totalPrice,
                              )}{' '}
                              ₽
                            </strong>

                            <small>
                              {formatPrice(
                                booking.pricePerDay,
                              )}{' '}
                              ₽ / сутки
                            </small>
                          </div>

                          {canCancel ? (
                            <button
                              type="button"
                              className={
                                s.cancelButton
                              }
                              disabled={
                                cancelingId ===
                                booking.id
                              }
                              onClick={() =>
                                void handleCancel(
                                  booking,
                                )
                              }
                            >
                              {cancelingId ===
                              booking.id
                                ? 'Отменяем…'
                                : 'Отменить'}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                },
              )}
            </div>
          </section>
        )}

        <section className={s.bottomBlock}>
          <div>
            <strong>
              Хотите найти ещё вариант?
            </strong>

            <span>
              Посмотрите весь каталог
              квартир DomRent.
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
    </main>
  );
}