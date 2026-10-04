import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';

import { SearchOutlined } from '@mui/icons-material';

import s from './SearchForm.module.css';

import type { SearchFormProps } from './searchForm.types';

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function SearchForm({
  values,
  onChange,
  onSearch,
}: SearchFormProps) {
  const [dateError, setDateError] = useState('');

  const today = getToday();

  useEffect(() => {
    if (!values.checkIn || !values.checkOut) {
      setDateError(
        'Укажите дату заезда и дату выезда.',
      );
      return;
    }

    if (values.checkIn < today) {
      setDateError(
        'Дата заезда не может быть раньше сегодняшнего дня.',
      );
      return;
    }

    if (values.checkOut < today) {
      setDateError(
        'Дата выезда не может быть раньше сегодняшнего дня.',
      );
      return;
    }

    if (values.checkOut <= values.checkIn) {
      setDateError(
        'Дата выезда должна быть позже даты заезда.',
      );
      return;
    }

    setDateError('');
  }, [values.checkIn, values.checkOut, today]);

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

    if (!values.checkIn || !values.checkOut) {
      setDateError(
        'Укажите дату заезда и дату выезда.',
      );
      return;
    }

    if (values.checkIn < today) {
      setDateError(
        'Дата заезда не может быть раньше сегодняшнего дня.',
      );
      return;
    }

    if (values.checkOut < today) {
      setDateError(
        'Дата выезда не может быть раньше сегодняшнего дня.',
      );
      return;
    }

    if (values.checkOut <= values.checkIn) {
      setDateError(
        'Дата выезда должна быть позже даты заезда.',
      );
      return;
    }

    setDateError('');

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