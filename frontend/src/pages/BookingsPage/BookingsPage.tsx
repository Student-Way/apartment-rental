import { useMemo, useState } from 'react';

import { BookingModal } from '@/components/BookingModal/BookingModal';

import s from './BookingsPage.module.css';

interface Booking {
  id: number;
  title: string;
  address: string;
  dates: string;
  guests: string;
  price: string;
  status:
    | 'Подтверждено'
    | 'Ожидает подтверждения'
    | 'Завершено'
    | 'Отменено';
  image: string;
}

type BookingFilter =
  | 'Все'
  | 'Предстоящие'
  | 'Завершённые';

const initialBookings: Booking[] = [
  {
    id: 1,
    title: 'Светлая квартира в центре',
    address: 'Москва · Арбат · Новый Арбат',
    dates: '18 октября — 23 октября',
    guests: '2 гостя',
    price: '22 500 ₽',
    status: 'Подтверждено',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 2,
    title: 'Современная квартира у парка',
    address: 'Москва · Сокол · Ленинградский проспект',
    dates: '2 ноября — 5 ноября',
    guests: '2 гостя',
    price: '11 400 ₽',
    status: 'Ожидает подтверждения',
    image:
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=80',
  },
  {
    id: 3,
    title: 'Просторная квартира для семьи',
    address: 'Москва · Хамовники · ул. Усачёва',
    dates: '10 сентября — 15 сентября',
    guests: '4 гостя',
    price: '31 000 ₽',
    status: 'Завершено',
    image:
      'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1000&q=80',
  },
];

const filters: BookingFilter[] = [
  'Все',
  'Предстоящие',
  'Завершённые',
];

export interface BookingsPageProps {
  onNavigate?: (id: string) => void;
}

export function BookingsPage({
  onNavigate,
}: BookingsPageProps) {
  const [bookings, setBookings] =
    useState<Booking[]>(initialBookings);

  const [activeFilter, setActiveFilter] =
    useState<BookingFilter>('Все');

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const [bookingToCancel, setBookingToCancel] =
    useState<Booking | null>(null);

  const filteredBookings = useMemo(() => {
    if (activeFilter === 'Предстоящие') {
      return bookings.filter(
        (booking) =>
          booking.status === 'Подтверждено' ||
          booking.status === 'Ожидает подтверждения',
      );
    }

    if (activeFilter === 'Завершённые') {
      return bookings.filter(
        (booking) =>
          booking.status === 'Завершено' ||
          booking.status === 'Отменено',
      );
    }

    return bookings;
  }, [activeFilter, bookings]);

  const activeBookingsCount = bookings.filter(
    (booking) =>
      booking.status === 'Подтверждено' ||
      booking.status === 'Ожидает подтверждения',
  ).length;

  function handleCancelBooking() {
    if (!bookingToCancel) {
      return;
    }

    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingToCancel.id
          ? {
              ...booking,
              status: 'Отменено',
            }
          : booking,
      ),
    );

    if (selectedBooking?.id === bookingToCancel.id) {
      setSelectedBooking(null);
    }

    setBookingToCancel(null);
  }

  function handleOpenDetails(booking: Booking) {
    setSelectedBooking(booking);
  }

  function handleFindApartment() {
    onNavigate?.('apartments');
  }

  return (
    <main className={s.page}>
      <div className={s.container}>
        <section className={s.hero}>
          <div>
            <div className={s.kicker}>Личный кабинет</div>

            <h1>Мои бронирования</h1>

            <p>
              Здесь отображаются ваши текущие и прошлые
              бронирования в DomRent.
            </p>
          </div>

          <div className={s.count}>
            <strong>{activeBookingsCount}</strong>
            <span>активных бронирования</span>
          </div>
        </section>

        <div className={s.filters}>
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`${s.filter} ${
                activeFilter === filter ? s.filterActive : ''
              }`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredBookings.length > 0 ? (
          <section className={s.list}>
            {filteredBookings.map((booking) => (
              <article
                key={booking.id}
                className={s.card}
              >
                <div
                  className={s.image}
                  style={{
                    backgroundImage: `url(${booking.image})`,
                  }}
                />

                <div className={s.cardBody}>
                  <div className={s.cardTop}>
                    <div>
                      <h2>{booking.title}</h2>

                      <p className={s.address}>
                        {booking.address}
                      </p>
                    </div>

                    <span
                      className={`${s.status} ${
                        booking.status === 'Подтверждено'
                          ? s.statusConfirmed
                          : booking.status ===
                              'Ожидает подтверждения'
                            ? s.statusPending
                            : booking.status ===
                                'Завершено'
                              ? s.statusCompleted
                              : s.statusCancelled
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className={s.details}>
                    <div>
                      <span>Даты</span>
                      <strong>{booking.dates}</strong>
                    </div>

                    <div>
                      <span>Гости</span>
                      <strong>{booking.guests}</strong>
                    </div>

                    <div>
                      <span>Стоимость</span>
                      <strong>{booking.price}</strong>
                    </div>
                  </div>

                  <div className={s.actions}>
                    <button
                      type="button"
                      className={s.detailsButton}
                      onClick={() =>
                        handleOpenDetails(booking)
                      }
                    >
                      Подробнее
                    </button>

                    {booking.status !== 'Отменено' &&
                    booking.status !== 'Завершено' ? (
                      <button
                        type="button"
                        className={s.cancelButton}
                        onClick={() =>
                          setBookingToCancel(booking)
                        }
                      >
                        Отменить
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className={s.empty}>
            <div className={s.emptyIcon}>⌂</div>

            <h2>Бронирований пока нет</h2>

            <p>
              Выберите квартиру и оформите первое
              бронирование.
            </p>

            <button
              type="button"
              className={s.findButton}
              onClick={handleFindApartment}
            >
              Найти квартиру
            </button>
          </section>
        )}

        <section className={s.bottomBlock}>
          <div>
            <strong>Хотите забронировать ещё одну квартиру?</strong>

            <span>
              Посмотрите доступные варианты в каталоге DomRent.
            </span>
          </div>

          <button
            type="button"
            onClick={handleFindApartment}
          >
            Открыть каталог
          </button>
        </section>
      </div>

      <BookingModal
        open={Boolean(selectedBooking)}
        title={selectedBooking?.title ?? ''}
        address={selectedBooking?.address ?? ''}
        dates={selectedBooking?.dates ?? ''}
        guests={selectedBooking?.guests ?? ''}
        price={selectedBooking?.price ?? ''}
        onClose={() => setSelectedBooking(null)}
        onCancel={
          selectedBooking &&
          selectedBooking.status !== 'Завершено' &&
          selectedBooking.status !== 'Отменено'
            ? () => setBookingToCancel(selectedBooking)
            : undefined
        }
      />

      <BookingModal
        open={Boolean(bookingToCancel)}
        title={
          bookingToCancel
            ? `Отменить «${bookingToCancel.title}»?`
            : ''
        }
        address={bookingToCancel?.address ?? ''}
        dates={bookingToCancel?.dates ?? ''}
        guests={bookingToCancel?.guests ?? ''}
        price={bookingToCancel?.price ?? ''}
        onClose={() => setBookingToCancel(null)}
        onCancel={handleCancelBooking}
      />
    </main>
  );
}