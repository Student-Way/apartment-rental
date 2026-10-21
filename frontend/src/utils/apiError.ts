/** Достаёт message из ответа API (axios), иначе возвращает fallback. */
export function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    const message = response?.data?.message;

    if (message) {
      return message;
    }
  }

  return fallback;
}
