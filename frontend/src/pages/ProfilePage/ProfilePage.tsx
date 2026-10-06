import { useAuth } from '@/context/AuthContext';

import s from './ProfilePage.module.css';

interface ProfilePageProps {
  onNavigate: (id: string) => void;
}

export function ProfilePage({
  onNavigate,
}: ProfilePageProps) {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <main className={s.page}>
        <div className={s.container}>
          <section className={s.card}>
            <h1 className={s.title}>
              Профиль
            </h1>

            <p className={s.message}>
              Необходимо войти в аккаунт.
            </p>

            <button
              type="button"
              className={s.primaryButton}
              onClick={() =>
                onNavigate('login')
              }
            >
              Войти
            </button>
          </section>
        </div>
      </main>
    );
  }

  async function handleLogout() {
    try {
      await logout();
      onNavigate('home');
    } catch (error) {
      console.error(
        'Не удалось выполнить выход:',
        error,
      );
    }
  }

  const registrationDate =
    new Date(
      user.createdAt,
    ).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  return (
    <main className={s.page}>
      <div className={s.container}>
        <div className={s.headingRow}>
          <div>
            <span className={s.eyebrow}>
              DomRent
            </span>

            <h1 className={s.title}>
              Мой профиль
            </h1>

            <p className={s.subtitle}>
              Здесь хранится информация о вашем
              аккаунте.
            </p>
          </div>
        </div>

        <section className={s.card}>
          <div className={s.avatar}>
            {user.name
              .trim()
              .charAt(0)
              .toUpperCase()}
          </div>

          <div className={s.info}>
            <div className={s.infoRow}>
              <span className={s.label}>
                Имя
              </span>

              <span className={s.value}>
                {user.name}
              </span>
            </div>

            <div className={s.infoRow}>
              <span className={s.label}>
                Email
              </span>

              <span className={s.value}>
                {user.email}
              </span>
            </div>

            <div className={s.infoRow}>
              <span className={s.label}>
                Дата регистрации
              </span>

              <span className={s.value}>
                {registrationDate}
              </span>
            </div>
          </div>

          <div className={s.actions}>
            <button
              type="button"
              className={s.secondaryButton}
              onClick={() =>
                onNavigate('bookings')
              }
            >
              Мои бронирования
            </button>

            <button
              type="button"
              className={s.logoutButton}
              onClick={handleLogout}
            >
              Выйти из аккаунта
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}