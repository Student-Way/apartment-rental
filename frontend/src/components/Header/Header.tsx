import clsx from 'clsx';

import s from './Header.module.css';

import type { NavItem } from './header.types';
import { DEFAULT_NAV } from './header.config';

export interface HeaderProps {
  navItems?: NavItem[];
  activeNavId: string;
  onNavigate: (id: string) => void;
  onLogin?: () => void;
  onRegister?: () => void;
}

export function Header({
  navItems = DEFAULT_NAV,
  activeNavId,
  onNavigate,
  onLogin,
  onRegister,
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
          <div className={s.logoBox} aria-hidden="true">
            D
          </div>

          <div className={s.app}>DomRent</div>
        </button>

        <nav
          className={s.nav}
          aria-label="Основная навигация"
        >
          {navItems.map((item) => {
            const active = item.id === activeNavId;

            return (
              <button
                key={item.id}
                type="button"
                className={clsx(
                  s.tab,
                  active && s.tabActive,
                )}
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className={s.spacer} />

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
      </div>
    </header>
  );
}