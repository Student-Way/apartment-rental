import {
  useState,
  type FormEvent,
} from 'react';

import { useAuth } from '@/context/AuthContext';

import s from './LoginPage.module.css';

export interface LoginPageProps {
  onNavigate: (id: string) => void;
}

export function LoginPage({
  onNavigate,
}: LoginPageProps) {
  const { login } = useAuth();

  const [email, setEmail] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [error, setError] =
    useState('');

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError('');

    if (!email.trim() || !password) {
      setError(
        'Введите email и пароль.',
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await login({
        email,
        password,
      });

      onNavigate('home');
    } catch (requestError) {
      console.error(
        'Ошибка входа:',
        requestError,
      );

      setError(
        'Не удалось выполнить вход. Проверьте email и пароль.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={s.page}>
      <div className={s.container}>
        <section className={s.card}>
          <div className={s.kicker}>
            DomRent
          </div>

          <h1>Вход в аккаунт</h1>

          <p className={s.description}>
            Войдите, чтобы управлять
            бронированиями и избранными
            квартирами.
          </p>

          <form
            className={s.form}
            onSubmit={handleSubmit}
          >
            <label className={s.field}>
              <span>Email</span>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label className={s.field}>
              <span>Пароль</span>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value,
                  )
                }
                placeholder="Минимум 8 символов"
                autoComplete="current-password"
                required
              />
            </label>

            {error ? (
              <div
                className={s.error}
                role="alert"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className={s.submit}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Входим…'
                : 'Войти'}
            </button>
          </form>

          <div className={s.footer}>
            <span>
              Ещё нет аккаунта?
            </span>

            <button
              type="button"
              onClick={() =>
                onNavigate('register')
              }
            >
              Зарегистрироваться
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}