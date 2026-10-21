/**
 * Сохранение состояния моков в localStorage, чтобы данные
 * (пользователи, бронирования, избранное) переживали перезагрузку.
 * При изменении сидов увеличьте версию — старое состояние будет проигнорировано.
 */
const STORAGE_PREFIX = 'domrent:mock:v2:';
const MOCK_KEYS_PREFIX = 'domrent:mock:';
export const CURRENT_USER_KEY = 'domrent:current-user-id';

export function loadMockState<T>(
  key: string,
  seed: T,
): T {
  try {
    const raw = localStorage.getItem(
      STORAGE_PREFIX + key,
    );

    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // localStorage недоступен или данные повреждены — используем сиды
  }

  return structuredClone(seed);
}

export function saveMockState<T>(
  key: string,
  value: T,
) {
  try {
    localStorage.setItem(
      STORAGE_PREFIX + key,
      JSON.stringify(value),
    );
  } catch {
    // localStorage недоступен — состояние останется только в памяти
  }
}

/**
 * Удаляет сохранённое состояние моков (все версии) и текущую сессию.
 * После перезагрузки страницы моки заново инициализируются из сидов.
 */
export function resetMockState() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(MOCK_KEYS_PREFIX))
      .forEach((key) => localStorage.removeItem(key));

    localStorage.removeItem(CURRENT_USER_KEY);
  } catch {
    // localStorage недоступен — сбрасывать нечего
  }
}
