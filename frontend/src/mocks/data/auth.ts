import type { User } from '@/types/user';

import {
  CURRENT_USER_KEY,
  loadMockState,
  saveMockState,
} from '@/mocks/utils/storage';

export interface MockAuthUser extends User {
  password: string;
}

const seedUsers: MockAuthUser[] = [
  {
    id: '1',
    name: 'Иван Петров',
    email: 'ivan@example.com',
    password: '12345678',
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  },
  {
    id: '2',
    name: 'Анна Смирнова',
    email: 'anna@example.com',
    password: '12345678',
    createdAt: '2026-09-12T08:30:00.000Z',
    updatedAt: '2026-09-12T08:30:00.000Z',
  },
];

export const mockUsers: MockAuthUser[] =
  loadMockState('users', seedUsers);

function persistMockUsers() {
  saveMockState('users', mockUsers);
}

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

  const maxId = mockUsers.reduce(
    (max, user) =>
      Math.max(max, Number(user.id) || 0),
    0,
  );

  const user: MockAuthUser = {
    id: String(maxId + 1),
    name,
    email,
    password,
    createdAt: now,
    updatedAt: now,
  };

  mockUsers.push(user);
  persistMockUsers();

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
