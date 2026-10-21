import { useState } from 'react';

import clsx from 'clsx';

import s from './ApartmentPhoto.module.css';

interface ApartmentPhotoProps {
  src: string;
  alt: string;
  className?: string;
  placeholderClassName?: string;
}

/**
 * Фото квартиры с запасным вариантом: если ссылки нет
 * или изображение не загрузилось, показываем заглушку.
 */
export function ApartmentPhoto({
  src,
  alt,
  className,
  placeholderClassName,
}: ApartmentPhotoProps) {
  const [failedSrc, setFailedSrc] =
    useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        className={clsx(
          s.placeholder,
          placeholderClassName,
        )}
        role="img"
        aria-label={alt}
      >
        <span>Фото недоступно</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}
