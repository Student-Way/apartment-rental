import { http, HttpResponse } from 'msw';

import {
  createMockUser,
  getCurrentMockUser,
  mockUsers,
  setCurrentMockUser,
  toPublicUser,
} from '@/mocks/data/auth';

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export const authHandlers = [
  http.post(
    '/api/auth/register',
    async ({ request }) => {
      const body = (await request.json()) as {
        name?: string;
        email?: string;
        password?: string;
      };

      const name = body.name?.trim() ?? '';
      const email =
        normalizeEmail(body.email ?? '');
      const password =
        body.password ?? '';

      if (
        name.length < 2 ||
        email.length < 5 ||
        password.length < 8
      ) {
        return HttpResponse.json(
          {
            message:
              'Проверьте имя, email и пароль.',
          },
          {
            status: 400,
          },
        );
      }

      const existingUser =
        mockUsers.find(
          (user) =>
            normalizeEmail(user.email) ===
            email,
        );

      if (existingUser) {
        return HttpResponse.json(
          {
            message:
              'Пользователь с таким email уже существует.',
          },
          {
            status: 409,
          },
        );
      }

      const user = createMockUser(
        name,
        email,
        password,
      );

      setCurrentMockUser(user.id);

      return HttpResponse.json(
        {
          user: toPublicUser(user),
        },
        {
          status: 201,
        },
      );
    },
  ),

  http.post(
    '/api/auth/login',
    async ({ request }) => {
      const body = (await request.json()) as {
        email?: string;
        password?: string;
      };

      const email =
        normalizeEmail(body.email ?? '');
      const password =
        body.password ?? '';

      const user = mockUsers.find(
        (item) =>
          normalizeEmail(item.email) ===
            email &&
          item.password === password,
      );

      if (!user) {
        return HttpResponse.json(
          {
            message:
              'Неверный email или пароль.',
          },
          {
            status: 401,
          },
        );
      }

      setCurrentMockUser(user.id);

      return HttpResponse.json({
        user: toPublicUser(user),
      });
    },
  ),

  http.post(
    '/api/auth/logout',
    () => {
      setCurrentMockUser(null);

      return new HttpResponse(null, {
        status: 204,
      });
    },
  ),

  http.get(
    '/api/auth/me',
    () => {
      const user =
        getCurrentMockUser();

      if (!user) {
        return HttpResponse.json(
          {
            message:
              'Пользователь не авторизован.',
          },
          {
            status: 401,
          },
        );
      }

      return HttpResponse.json({
        user: toPublicUser(user),
      });
    },
  ),
];