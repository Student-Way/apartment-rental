# DomRent

**DomRent** — веб-приложение для аренды квартир: каталог жилья с поиском и фильтрами, просмотр подробной информации о квартире, бронирование на выбранные даты, избранное и личный профиль.

Проект состоит из frontend и backend. Для хранения данных используется PostgreSQL, взаимодействие с базой данных реализовано через Prisma ORM. Авторизация построена на подписанной cookie-сессии.

**Ссылки на проект:**
- GitHub: https://github.com/Student-Way/apartment-rental
- Приложение: https://mord0vets.github.io/apartment-rental/
- Backend API: https://apartment-rental-6vta.onrender.com
- Проверка состояния backend: https://apartment-rental-6vta.onrender.com/api/health

## Содержание

- [Возможности](#возможности)
- [Технологический стек](#технологический-стек)
- [Структура проекта](#структура-проекта)
- [Требования](#требования)
- [Настройка окружения](#настройка-окружения)
- [Локальный запуск](#локальный-запуск)
- [Запуск через Docker](#запуск-через-docker)
- [Работа с базой данных](#работа-с-базой-данных)
- [API](#api)
- [Проверка и сборка](#проверка-и-сборка)
- [Особенности реализации](#особенности-реализации)
- [CI/CD и развёртывание](#cicd-и-развёртывание)
- [Описание реализации](#описание-реализации)

## Возможности

- Главная страница с информацией о сервисе.
- Каталог квартир с постраничной загрузкой.
- Поиск по названию и фильтрация по городу, цене, количеству комнат, числу гостей, наличию парковки и статусу.
- Подбор квартир, свободных на выбранные даты заезда и выезда.
- Сортировка каталога: по популярности, по возрастанию и убыванию цены.
- Подробная информация о квартире в модальном окне.
- Бронирование квартиры с проверкой доступности дат: пересекающиеся брони блокируются.
- Подтверждение брони сразу при создании.
- Просмотр и отмена своих бронирований.
- Избранные квартиры.
- Регистрация, вход и выход из аккаунта.
- Страница профиля пользователя.

## Технологический стек

### Frontend

- **React 19** — библиотека для создания пользовательского интерфейса.
- **TypeScript** — типизация JavaScript и повышение надёжности кода.
- **Vite** — инструмент разработки и сборки приложения.
- **Material UI** — готовые компоненты и иконки.
- **Axios** — выполнение HTTP-запросов к backend.
- **MSW (Mock Service Worker)** — перехват запросов и предоставление тестовых данных.
- **CSS Modules** — изолированная стилизация компонентов.
- **Vitest + Testing Library** — unit-тесты и тесты компонентов.
- **Playwright** — E2E-тесты.
- **Oxlint** — проверка исходного кода.

### Backend

- **Node.js 24** — среда выполнения JavaScript.
- **TypeScript** — типизация серверного кода.
- **Fastify 5** — веб-фреймворк для создания REST API.
- **Prisma ORM 6** — взаимодействие с базой данных.
- **PostgreSQL 17** — реляционная база данных.
- **TypeBox** — описание схем и валидация данных запросов.
- **Swagger / OpenAPI** — описание и документирование API.
- **@fastify/cookie** — подписанные cookie для сессий.
- **Helmet** — настройка HTTP-заголовков безопасности.
- **CORS** — управление доступом к API с других источников.
- **Rate Limit** — ограничение частоты запросов.
- **Vitest** — тесты backend.

### Инфраструктура

- **Docker** — контейнеризация приложения.
- **Docker Compose** — запуск нескольких сервисов.
- **Nginx** — веб-сервер и проксирование запросов.
- **Scalar API Reference** — интерфейс документации API.
- **GitHub Actions** — автоматическая проверка, сборка и развёртывание проекта.
- **GitHub Pages** — размещение frontend.
- **Render** — размещение backend и PostgreSQL.

## Структура проекта

```text
apartment-rental/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── fullstack-e2e.yml
│       └── seed.yml
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── plugins/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── utils/
│   │   ├── app.ts
│   │   ├── config.ts
│   │   ├── errors.ts
│   │   ├── mappers.ts
│   │   ├── schemas.ts
│   │   ├── server.ts
│   │   └── types.ts
│   ├── tests/
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
│
├── frontend/
│   ├── e2e/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── mocks/
│   │   ├── pages/
│   │   ├── tests/
│   │   ├── types/
│   │   └── utils/
│   ├── nginx/
│   │   └── nginx.conf
│   ├── Dockerfile
│   ├── package.json
│   ├── playwright.config.ts
│   └── vite.config.ts
│
├── nginx/
│   └── nginx.conf
│
├── .env.example
├── .gitignore
├── compose.base.yaml
├── compose.dev.yaml
└── compose.prod.yaml
```

## Требования

Для локальной разработки необходимы:

- Node.js 24.x
- npm 10.x и выше
- PostgreSQL
- Git

Для запуска в контейнерах дополнительно необходим Docker Desktop с Docker Compose v2.

## Настройка окружения

В проекте используются отдельные файлы окружения.

### 1. Корневой `.env`

Используется Docker Compose. Шаблон лежит в `.env.example`:

```bash
cp .env.example .env
```

Необходимые переменные:

```env
POSTGRES_DB=имя_базы
POSTGRES_USER=пользователь
POSTGRES_PASSWORD=пароль

# Подпись cookie сессии (обязательна, в production — длинная случайная строка)
COOKIE_SECRET=случайная_строка

# Frontend и API на одном домене (compose, Vite-прокси) — false
CROSS_SITE_COOKIES=false

# Дополнительные origin для CORS через запятую (локально пусто)
CORS_ORIGINS=

# Какие compose-файлы использовать по умолчанию
# (на Windows разделитель «;», на Linux/macOS «:»)
COMPOSE_FILE=compose.base.yaml;compose.dev.yaml
```

### 2. `backend/.env`

Используется backend и Prisma при локальном запуске без Docker.

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DB_NAME?schema=public"
```

Вместо `USER`, `PASSWORD` и `DB_NAME` необходимо указать свои параметры подключения к PostgreSQL.

### 3. `frontend/.env.development`

Файл уже есть в репозитории:

```env
VITE_API_URL=/api
VITE_USE_MOCKS=false
```

Для разработки с тестовыми данными MSW значение `VITE_USE_MOCKS` меняется на `true`. Лучше сделать это в локальном файле `frontend/.env.development.local`, который не попадает в Git.

### 4. Production-сборка frontend

Адрес API для production задаётся переменной `VITE_API_URL` на этапе сборки в workflow `ci.yml`:

```env
VITE_API_URL=https://apartment-rental-6vta.onrender.com/api
```

Не публикуйте пароли и другие секретные значения в GitHub. Файлы `.env` с конфиденциальными данными исключены из Git с помощью `.gitignore`.

## Локальный запуск

### 1. Клонирование проекта

```bash
git clone https://github.com/mord0vets/apartment-rental.git
cd apartment-rental
```

### 2. Установка зависимостей frontend

```bash
cd frontend
npm ci
```

### 3. Установка зависимостей backend

Из корневой папки проекта:

```bash
cd backend
npm ci
```

### 4. Подготовка базы данных

Необходимо создать PostgreSQL-базу данных и настроить `DATABASE_URL` в `backend/.env`.

После этого из папки `backend` выполнить:

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
```

Команды выполняют следующие действия:

- `db:generate` — генерирует Prisma Client.
- `db:deploy` — применяет миграции.
- `db:seed` — заполняет базу демонстрационными данными.

### 5. Запуск backend

Из папки `backend`:

```bash
npm run dev
```

По умолчанию сервер запускается на порту `3000`. Для сессий необходимо задать `COOKIE_SECRET`; в режиме разработки без него используется значение по умолчанию.

### 6. Запуск frontend

В отдельном терминале:

```bash
cd frontend
npm run dev
```

Frontend запускается на порту `5173`.

Открыть приложение:

http://localhost:5173/apartment-rental/

Приложение собирается с `base: '/apartment-rental/'`, поэтому адрес включает это окончание. При использовании `VITE_USE_MOCKS=false` запросы `/api` перенаправляются Vite на локальный backend `http://localhost:3000`.

## Запуск через Docker

Docker Compose позволяет запускать приложение вместе с PostgreSQL, backend, frontend и документацией API.

Для начала создайте `.env` из шаблона (см. раздел «Настройка окружения»).

### Режим разработки

Из корневой папки проекта:

```bash
docker compose -f compose.base.yaml -f compose.dev.yaml up -d --build
```

В режиме разработки используются:

- PostgreSQL 17 Alpine;
- Fastify backend (`tsx watch`, перезапуск при изменениях);
- React frontend с Vite и HMR;
- отдельный Nginx как единая точка входа;
- Scalar API Reference.

Исходный код frontend и backend подключается к контейнерам через volumes. Миграции Prisma применяются при старте backend.

Заполнить базу демонстрационными данными:

```bash
docker compose -f compose.base.yaml -f compose.dev.yaml exec backend npm run db:seed
```

### Production-режим

Перед запуском остановите dev-режим: оба режима используют порт 80.

```bash
docker compose -f compose.base.yaml -f compose.prod.yaml up -d --build
```

В production:

- frontend собирается в статические файлы;
- Nginx находится внутри frontend-контейнера и проксирует `/api`, `/openapi.json` и `/docs`;
- backend запускается в production-режиме из скомпилированного кода;
- PostgreSQL хранит данные в Docker volume;
- миграции Prisma применяются при запуске backend.

Демонстрационные данные в production-образе:

```bash
docker compose -f compose.base.yaml -f compose.prod.yaml exec backend node dist/seed/run.js
```

### Адреса после запуска

- Приложение: http://localhost/
- Проверка backend: http://localhost/api/health
- Документация API: http://localhost/docs
- OpenAPI-спецификация: http://localhost/openapi.json

### Остановка контейнеров

```bash
docker compose -f compose.base.yaml -f compose.dev.yaml down
```

Для production:

```bash
docker compose -f compose.base.yaml -f compose.prod.yaml down
```

Для удаления контейнеров вместе с томами:

```bash
docker compose -f compose.base.yaml -f compose.dev.yaml down -v
```

**Внимание:** параметр `-v` удаляет Docker volumes, включая данные PostgreSQL.

## Работа с базой данных

В проекте используется PostgreSQL и Prisma ORM.

Основная схема находится в:

```text
backend/prisma/schema.prisma
```

Она содержит модели:

- `User` — пользователи;
- `Apartment` — квартиры;
- `Booking` — бронирования;
- `Favorite` — избранные квартиры пользователей.

А также перечисления:

- `ApartmentStatus` — статус квартиры;
- `BookingStatus` — статус бронирования (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`).

Миграции хранятся в:

```text
backend/prisma/migrations/
```

Основные команды (выполняются из папки `backend`):

```bash
npm run db:generate   # генерация Prisma Client
npm run db:migrate    # создание и применение миграции в разработке
npm run db:deploy     # применение готовых миграций
npm run db:seed       # демонстрационные данные
```

Сид создаёт 20 квартир и двух демонстрационных пользователей (`ivan@example.com` и `anna@example.com`, пароль `12345678`) с несколькими бронированиями. Демонстрационные пароли общеизвестны, поэтому использовать сид с реальными данными не следует.

## API

Backend предоставляет REST API. Основные маршруты:

| Метод | Endpoint | Назначение |
|---|---|---|
| GET | `/api/health` | Проверка состояния сервера и БД |
| GET | `/api/apartments` | Список квартир с фильтрами и пагинацией |
| GET | `/api/apartments/stats` | Статистика по квартирам |
| GET | `/api/apartments/:id` | Информация о квартире |
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход |
| POST | `/api/auth/logout` | Выход |
| GET | `/api/auth/me` | Текущий пользователь |
| GET | `/api/bookings` | Бронирования пользователя |
| GET | `/api/bookings/:id` | Информация о бронировании |
| POST | `/api/bookings` | Создание бронирования |
| PATCH | `/api/bookings/:id` | Отмена бронирования |
| GET | `/api/favorites` | Избранные квартиры |
| POST | `/api/favorites` | Добавление в избранное |
| DELETE | `/api/favorites/:apartmentId` | Удаление из избранного |
| GET | `/openapi.json` | OpenAPI-спецификация |

Маршруты бронирований и избранного доступны только авторизованным пользователям.

Для каталога поддерживаются параметры:

```text
/api/apartments?page=1&pageSize=12&q=лофт&city=Москва&minPrice=2000&maxPrice=8000&minRooms=1&maxRooms=3&guests=2&parking=true&checkIn=2027-01-10&checkOut=2027-01-15&sort=priceAsc
```

Документация API через Scalar доступна по адресу:

```text
http://localhost/docs
```

при запуске через Docker и Nginx.

## Проверка и сборка

### Frontend

Из папки `frontend`:

```bash
npm run lint
npm test
npm run test:run
npm run test:coverage
npm run build
npm run preview
```

Для запуска E2E-тестов (требуется установленный браузер Chromium и запущенное приложение):

```bash
npx playwright install chromium
npx playwright test
```

Назначение команд:

- `lint` — проверка исходного кода с помощью Oxlint;
- `test` — запуск тестов Vitest в режиме наблюдения;
- `test:run` — однократный запуск тестов;
- `test:coverage` — запуск тестов с формированием отчёта о покрытии;
- `build` — проверка TypeScript и production-сборка;
- `preview` — локальный просмотр собранного приложения;
- `playwright test` — пользовательские E2E-тесты, в том числе проверка связки frontend и backend.

### Backend

Из папки `backend`:

```bash
npm test
npm run test:run
npm run test:coverage
npm run lint
npm run build
npm start
```

Назначение команд:

- `test` и `test:run` — запуск backend-тестов с помощью Vitest (в режиме наблюдения и однократно);
- `test:coverage` — тесты с отчётом о покрытии;
- `lint` — проверка исходного кода с помощью Oxlint;
- `build` — компиляция TypeScript;
- `start` — запуск собранного backend.

Backend-тесты покрывают авторизацию, каталог квартир, бронирования, избранное, проверку состояния сервера и хеширование паролей. На frontend покрыты API-модули, карточка квартиры, модальное окно бронирования и контекст авторизации.

## Особенности реализации

### Работа с тестовыми данными

Для frontend предусмотрен MSW. Он перехватывает HTTP-запросы и возвращает демонстрационные данные из `src/mocks`.

MSW включается только в режиме разработки при значении:

```env
VITE_USE_MOCKS=true
```

При значении `false` приложение обращается к реальному backend.

### Авторизация и сессии

- Пароли хешируются алгоритмом scrypt из стандартной библиотеки Node.js, в БД хранится только хеш.
- После входа или регистрации backend выдаёт подписанную `httpOnly` cookie со сроком жизни 7 дней.
- Frontend отправляет запросы с `withCredentials`, а состояние пользователя хранится в `AuthContext`.
- При размещении frontend и API на разных доменах (GitHub Pages и Render) браузер отправит cookie только с атрибутами `SameSite=None; Secure`. Они включаются переменной `CROSS_SITE_COOKIES=true`.
- Браузеры со строгой защитой от сторонних cookie (например, Safari или Firefox в строгом режиме) могут блокировать такую сессию; для демонстрации рекомендуется использовать обычное окно Chrome.

### Бронирование

- При создании брони backend в одной транзакции проверяет, что квартира доступна, число гостей не превышает вместимость, а выбранные даты не пересекаются с существующими бронированиями.
- Конфликтующая бронь отклоняется с кодом `409`.
- Новая бронь сразу создаётся со статусом `CONFIRMED`.
- Бронь можно отменить (статус `CANCELLED`); завершённую бронь отменить нельзя.

### Управление состоянием

Для управления состоянием интерфейса используются встроенные механизмы React: хуки и контекст.

- Информация о текущем пользователе хранится в `AuthContext`.
- Логика бронирования вынесена в хук `useBookingFlow`.
- Поиск использует хук `useDebouncedValue`, чтобы не отправлять запрос на каждое нажатие клавиши.

Отдельная сторонняя библиотека глобального управления состоянием не используется.

### Обработка ошибок

Frontend выполняет HTTP-запросы через единый экземпляр Axios (`src/api/http.ts`). Функция `getApiErrorMessage` преобразует ответы сервера в понятные пользователю сообщения.

На backend используется единый формат ошибок **Problem Details (RFC 9457)**. Входящие данные валидируются схемами TypeBox, а ошибки валидации, конфликты и проблемы авторизации возвращаются с соответствующими HTTP-статусами (`400`, `401`, `404`, `409`, `429`).

### Навигация

Навигация между разделами приложения (квартиры, бронирования, избранное, профиль, вход и регистрация) организована средствами состояния React без отдельной библиотеки маршрутизации. Приложение собирается с `base: '/apartment-rental/'` для работы на GitHub Pages.

## CI/CD и развёртывание

Для автоматизации проверки и развёртывания проекта используются **GitHub Actions**, **GitHub Pages** и **Render**.

В проекте настроены три workflow.

### Основной pipeline (`ci.yml`)

Запускается при `push` и `pull_request` в ветку `main`.

Состоит из четырёх задач:

1. **Build frontend** — установка зависимостей (`npm ci`), запуск тестов Vitest, production-сборка с `VITE_API_URL`, указывающим на Render, и загрузка артефакта для GitHub Pages.
2. **Build backend** — установка зависимостей, генерация Prisma Client, запуск тестов Vitest и сборка TypeScript.
3. **Deploy to GitHub Pages** — публикация frontend. Выполняется только при `push`, после успешного прохождения двух предыдущих задач.
4. **Deploy backend to Render** — вызов Deploy Hook Render. Выполняется только при `push` в `main`, после успешной проверки frontend и backend.

### Full Stack E2E (`fullstack-e2e.yml`)

Запускается при `push` и `pull_request` в ветку `main`, а также вручную.

Поднимает сервис PostgreSQL 17 и выполняет:

1. Установку зависимостей frontend и backend.
2. Генерацию Prisma Client и сборку backend.
3. Применение миграций (`prisma migrate deploy`) и заполнение тестовой базы (`db:seed`).
4. Установку браузера Chromium.
5. Запуск E2E-тестов Playwright: проверка, что backend возвращает квартиры из PostgreSQL, и что они отображаются на главной странице приложения.

Отчёты и результаты Playwright сохраняются как артефакты.

### Заполнение базы (`seed.yml`)

Запускается только вручную (`workflow_dispatch`) и заполняет базу данных на Render демонстрационными данными. Строка подключения берётся из секрета `RENDER_DATABASE_URL`.

### Секреты GitHub

В настройках репозитория (Settings → Secrets and variables → Actions) заданы:

- `RENDER_DEPLOY_HOOK_URL` — адрес Deploy Hook сервиса на Render;
- `RENDER_DATABASE_URL` — строка подключения к базе на Render (для ручного заполнения).

### Развёртывание backend

Backend размещён на платформе Render как Docker Web Service (корень сборки `backend`, проверка работоспособности по пути `/api/health`). База данных PostgreSQL размещена на Render рядом с сервисом.

В production-образе (`backend/Dockerfile`, стейдж `prod`) перед запуском сервера автоматически выполняется `prisma migrate deploy`:

```dockerfile
CMD ["sh","-lc","npx prisma migrate deploy --schema=prisma/schema.prisma && node dist/server.js"]
```

Если миграция не применилась, развёртывание завершается ошибкой, и предыдущая версия продолжает работать.

Переменные окружения сервиса на Render:

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | Строка подключения к PostgreSQL (Internal Database URL) |
| `COOKIE_SECRET` | Секрет подписи cookie сессии |
| `CROSS_SITE_COOKIES` | `true` — cookie для работы между доменами |
| `CORS_ORIGINS` | `https://mord0vets.github.io` — домен frontend |

Таким образом, GitHub Actions отвечает за проверки и публикацию frontend и запускает развёртывание, а Render собирает и запускает backend.

### Проверка результата

После развёртывания доступны следующие адреса:

- Frontend: https://mord0vets.github.io/apartment-rental/
- Проверка backend: https://apartment-rental-6vta.onrender.com/api/health
- Каталог квартир: https://apartment-rental-6vta.onrender.com/api/apartments
- OpenAPI-спецификация: https://apartment-rental-6vta.onrender.com/openapi.json

Бесплатный тариф Render «засыпает» без нагрузки, поэтому первый запрос после простоя может выполняться до минуты.

## Описание реализации

### Frontend

Frontend реализован на React и TypeScript с использованием Vite.

Структура приложения разделена на отдельные папки:

- `components` — переиспользуемые компоненты интерфейса (карточка и модальное окно квартиры, форма бронирования, шапка, форма поиска, фото квартиры);
- `pages` — страницы приложения (главная, квартиры, бронирования, избранное, профиль, вход, регистрация);
- `api` — взаимодействие с сервером;
- `context` — контекст авторизации;
- `hooks` — пользовательские React-хуки;
- `mocks` — настройка MSW и демонстрационные данные;
- `types` — типы TypeScript;
- `utils` — вспомогательные функции;
- `tests` — настройка тестового окружения.

Компоненты оформлены в виде отдельных папок с CSS-модулями и типами, а для компонентов с логикой написаны тесты. Запросы к серверу выполняются с помощью Axios, а путь к API задаётся переменной окружения.

### Backend

Backend реализован на Node.js, TypeScript и Fastify.

Fastify используется для создания REST API и обработки HTTP-запросов. Маршруты разделены по файлам (`apartments`, `auth`, `bookings`, `favorites`, `system`), а подключение к БД и авторизация оформлены как плагины Fastify (`plugins/prisma.ts`, `plugins/auth.ts`).

Prisma отвечает за работу с моделями базы данных, миграциями и генерацией клиента для запросов к БД. Для проверки входящих данных используются схемы TypeBox; те же схемы формируют OpenAPI-документацию, которая отображается в Scalar.

Дополнительно используются Helmet, CORS и Rate Limit для настройки безопасности и обработки запросов; на маршрутах входа и регистрации действует более строгое ограничение частоты запросов.

### Интересные моменты проекта

В ходе разработки удалось объединить frontend и backend в полноценное клиент-серверное приложение, подключить PostgreSQL, настроить Prisma ORM, реализовать миграции и заполнение базы демонстрационными данными.

Отдельное внимание было уделено автоматизации: настроены GitHub Actions, тестирование frontend и backend, E2E-проверки с Playwright, автоматическая публикация frontend на GitHub Pages и развёртывание backend на Render с автоматическим применением миграций.

Отдельной задачей стала работа с cookie-сессией при размещении frontend и API на разных доменах, а также корректная проверка пересечения дат бронирования внутри транзакции.

В дальнейшем проект можно развивать: добавить онлайн-оплату, личный кабинет владельца жилья, отзывы и рейтинги, карту с расположением квартир и загрузку собственных фотографий.

---

**DomRent** — учебный проект, демонстрирующий разработку клиент-серверного веб-приложения с использованием React, TypeScript, Fastify, PostgreSQL, Prisma ORM и Docker.
