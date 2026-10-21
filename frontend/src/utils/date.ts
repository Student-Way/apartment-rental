export function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getTodayIsoDate() {
  return toIsoDate(new Date());
}

export function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);

  return result;
}

export function countNights(
  checkIn: string,
  checkOut: string,
) {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);

  return Math.max(
    0,
    Math.round(
      (end.getTime() - start.getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  );
}

/** Возвращает текст ошибки или пустую строку, если даты корректны. */
export function validateStayDates(
  checkIn: string,
  checkOut: string,
) {
  const today = getTodayIsoDate();

  if (!checkIn || !checkOut) {
    return 'Укажите дату заезда и дату выезда.';
  }

  if (checkIn < today) {
    return 'Дата заезда не может быть раньше сегодняшнего дня.';
  }

  if (checkOut <= checkIn) {
    return 'Дата выезда должна быть позже даты заезда.';
  }

  return '';
}
