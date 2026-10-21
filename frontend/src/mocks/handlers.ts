import { apartmentHandlers } from './handlers/apartmentHandlers';
import { authHandlers } from './handlers/authHandlers';
import { bookingHandlers } from './handlers/bookingHandlers';
import { favoriteHandlers } from './handlers/favoriteHandlers';

export const handlers = [
  ...apartmentHandlers,
  ...authHandlers,
  ...bookingHandlers,
  ...favoriteHandlers,
];
