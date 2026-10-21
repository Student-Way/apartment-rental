import {
  type ChangeEvent,
  type FormEvent,
} from 'react';

import { SearchOutlined } from '@mui/icons-material';

import {
  getTodayIsoDate,
  validateStayDates,
} from '@/utils/date';

import s from './SearchForm.module.css';

import type { SearchFormProps } from './searchForm.types';

export function SearchForm({
  values,
  onChange,
  onSearch,
}: SearchFormProps) {
  const today = getTodayIsoDate();

  const dateError = validateStayDates(
    values.checkIn,
    values.checkOut,
  );

  function handleCityChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    onChange({
      ...values,
      city: event.target.value,
    });
  }

  function handleCheckInChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const checkIn = event.target.value;

    onChange({
      ...values,
      checkIn,
    });
  }

  function handleCheckOutChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const checkOut = event.target.value;

    onChange({
      ...values,
      checkOut,
    });
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (dateError) {
      return;
    }

    onSearch?.();
  }

  return (
    <form
      className={s.form}
      onSubmit={handleSubmit}
      noValidate
    >
      <label className={s.field}>
        <span>Город</span>

        <input
          type="text"
          value={values.city}
          onChange={handleCityChange}
          placeholder="Например, Москва"
        />
      </label>

      <label className={s.field}>
        <span>Заезд</span>

        <input
          type="date"
          value={values.checkIn}
          min={today}
          required
          onChange={handleCheckInChange}
          aria-invalid={
            Boolean(dateError) &&
            Boolean(values.checkIn) &&
            values.checkIn < today
          }
        />
      </label>

      <label className={s.field}>
        <span>Выезд</span>

        <input
          type="date"
          value={values.checkOut}
          min={values.checkIn || today}
          required
          onChange={handleCheckOutChange}
          aria-invalid={Boolean(dateError)}
        />
      </label>

      <button
        type="submit"
        className={s.button}
        disabled={Boolean(dateError)}
      >
        <span>Найти</span>
        <SearchOutlined />
      </button>

      {dateError ? (
        <div className={s.error} role="alert">
          {dateError}
        </div>
      ) : null}
    </form>
  );
}