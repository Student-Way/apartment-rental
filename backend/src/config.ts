const isProd = process.env.NODE_ENV === 'production'

function cookieSecret(): string {
  const secret = process.env.COOKIE_SECRET
  if (secret) return secret
  if (isProd) throw new Error('COOKIE_SECRET обязателен в production (длинная случайная строка).')
  return 'dev-only-secret-change-me'
}

/**
 * Cookie сессии. Если фронтенд и API на одном домене (NGINX в compose, Vite-прокси) — достаточно Lax.
 * Если на разных (GitHub Pages → Render), браузер пошлёт cookie только с SameSite=None; Secure:
 * включается переменной CROSS_SITE_COOKIES=true.
 */
const crossSite = process.env.CROSS_SITE_COOKIES === 'true'

export const config = {
  isProd,
  cookieSecret: cookieSecret(),
  cookieSecure: crossSite,
  cookieSameSite: (crossSite ? 'none' : 'lax') as 'none' | 'lax',
  sessionTtlSeconds: 7 * 24 * 60 * 60,
  /** Дополнительные origin для CORS через запятую, например https://user.github.io */
  corsOrigins: (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
}
