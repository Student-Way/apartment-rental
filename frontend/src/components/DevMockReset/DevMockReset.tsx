import { resetMockState } from '@/mocks/utils/storage';

import s from './DevMockReset.module.css';

/**
 * Dev-only кнопка: очищает сохранённое состояние моков (MSW)
 * и перезагружает приложение, чтобы моки поднялись из сидов.
 * Рендерится только при import.meta.env.DEV (тогда же запускается MSW).
 */
export function DevMockReset() {
  if (!import.meta.env.DEV) {
    return null;
  }

  function handleReset() {
    const confirmed = window.confirm(
      'Сбросить моки? Пользователи, бронирования и избранное вернутся к исходным данным, текущая сессия завершится.',
    );

    if (!confirmed) {
      return;
    }

    resetMockState();
    window.location.reload();
  }

  return (
    <button
      type="button"
      className={s.button}
      onClick={handleReset}
      title="Только для разработки: вернуть данные моков к исходным"
    >
      Сбросить моки
    </button>
  );
}
