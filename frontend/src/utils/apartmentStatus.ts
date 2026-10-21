import type { ApartmentStatus } from '@/types/apartment';

const APARTMENT_STATUS_LABELS: Record<
  ApartmentStatus,
  string
> = {
  AVAILABLE: 'Доступна',
  UNAVAILABLE: 'Недоступна',
  MAINTENANCE: 'На обслуживании',
};

export function getApartmentStatusLabel(
  status: ApartmentStatus,
) {
  return APARTMENT_STATUS_LABELS[status];
}
