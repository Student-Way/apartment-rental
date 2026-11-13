import { badRequest } from '../errors.js'

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_MS = 24 * 60 * 60 * 1000

/**
 * 'YYYY-MM-DD' → Date в полночь UTC. Prisma для колонок @db.Date принимает и отдаёт именно такой Date,
 * поэтому часовой пояс сервера на даты проживания не влияет.
 */
export function parseIsoDate(value: string): Date {
  const m = ISO_DATE.exec(value)
  const date = m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : null
  // Проверка «туда-обратно» отсекает несуществующие даты вроде 2026-02-31.
  if (!date || Number.isNaN(date.getTime()) || formatIsoDate(date) !== value) {
    throw badRequest(`Некорректная дата: ${value}. Ожидается формат ГГГГ-ММ-ДД.`)
  }
  return date
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/**
 * Самая ранняя допустимая дата заезда. Клиент сравнивает с «сегодня» в своей таймзоне,
 * сервер живёт в UTC — берём запас в сутки, чтобы пользователь западнее UTC не получил
 * отказ на сегодняшнюю дату.
 */
export function earliestCheckIn(): Date {
  const now = new Date()
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return new Date(todayUtc - DAY_MS)
}
