import type { User } from '@/types/user';

export interface MockAuthUser extends User {
  password: string;
}

const CURRENT_USER_KEY = 'domrent:current-user-id';

export const mockUsers: MockAuthUser[] = [
  {
    id: '1',
    name: 'Иван Петров',
    email: 'ivan@example.com',
    password: '12345678',
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  },
];

function readCurrentUserId(): string | null {
  try {
    return localStorage.getItem(CURRENT_USER_KEY);
  } catch {
    return null;
  }
}

let currentUserId: string | null =
  readCurrentUserId();

export function getCurrentMockUser(): MockAuthUser | null {
  if (!currentUserId) {
    return null;
  }

  return (
    mockUsers.find(
      (user) => user.id === currentUserId,
    ) ?? null
  );
}

export function setCurrentMockUser(
  userId: string | null,
) {
  currentUserId = userId;

  try {
    if (userId) {
      localStorage.setItem(
        CURRENT_USER_KEY,
        userId,
      );
    } else {
      localStorage.removeItem(
        CURRENT_USER_KEY,
      );
    }
  } catch {}
}

export function createMockUser(
  name: string,
  email: string,
  password: string,
): MockAuthUser {
  const now = new Date().toISOString();

  const user: MockAuthUser = {
    id: String(mockUsers.length + 1),
    name,
    email,
    password,
    createdAt: now,
    updatedAt: now,
  };

  mockUsers.push(user);

  return user;
}

export function toPublicUser(
  user: MockAuthUser,
): User {
  const {
    password: _password,
    ...publicUser
  } = user;

  return publicUser;
}