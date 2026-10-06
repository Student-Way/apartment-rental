import clsx from 'clsx';

import s from './Header.module.css';

import type { NavItem } from './header.types';
import { DEFAULT_NAV } from './header.config';

export interface HeaderProps {
  navItems?: NavItem[];
  activeNavId: string;
  onNavigate: (id: string) => void;
  isAuthenticated: boolean;
  userName?: string;
  onLogin?: () => void;
  onRegister?: () => void;
  onLogout?: () => void;
}

export function Header({
  navItems = DEFAULT_NAV,
  activeNavId,
  onNavigate,
  isAuthenticated,
  userName,
  onLogin,
  onRegister,
  onLogout,
}: HeaderProps) {
  return (
    <header className={s.header}>
      <div className={s.row}>
        <button
          type="button"
          className={s.brand}
          onClick={() => onNavigate('home')}
          aria-label="Перейти на главную"
        >
          <div
            className={s.logoBox}
            aria-hidden="true"
          >
            D
          </div>

          <div className={s.app}>
            DomRent
          </div>
        </button>

        <nav
          className={s.nav}
          aria-label="Основная навигация"
        >
          {navItems.map((item) => {
            const active =
              item.id === activeNavId;

            const isBookings =
              item.id === 'bookings';

            if (
              isBookings &&
              !isAuthenticated
            ) {
              return null;
            }

            return (
              <button
                key={item.id}
                type="button"
                className={clsx(
                  s.tab,
                  active &&
                    s.tabActive,
                )}
                onClick={() =>
                  onNavigate(item.id)
                }
                aria-current={
                  active
                    ? 'page'
                    : undefined
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className={s.spacer} />

        {isAuthenticated ? (
          <div className={s.userArea}>
            <button
              type="button"
              className={s.userName}
              onClick={() =>
                onNavigate('profile')
              }
            >
              {userName}
            </button>

            <button
              type="button"
              className={s.authButton}
              onClick={onLogout}
            >
              Выйти
            </button>
          </div>
        ) : (
          <div className={s.right}>
            <button
              type="button"
              className={s.authButton}
              onClick={onLogin}
            >
              Войти
            </button>

            <button
              type="button"
              className={clsx(
                s.authButton,
                s.registerButton,
              )}
              onClick={onRegister}
            >
              Регистрация
            </button>
          </div>
        )}
      </div>
    </header>
  );
}