import { apartmentHandlers } from './handlers/apartmentHandlers';
import { authHandlers } from './handlers/authHandlers';
import { bookingHandlers } from './handlers/bookingHandlers';

export const handlers = [
  ...apartmentHandlers,
  ...authHandlers,
  ...bookingHandlers,
];