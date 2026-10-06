import { http } from './http';

import type { User } from '@/types/user';

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
}

export async function register(
  payload: RegisterRequest,
): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>(
    '/auth/register',
    payload,
  );

  return data;
}

export async function login(
  payload: LoginRequest,
): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>(
    '/auth/login',
    payload,
  );

  return data;
}

export async function logout(): Promise<void> {
  await http.post('/auth/logout');
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { data } = await http.get<AuthResponse>(
      '/auth/me',
    );

    return data.user;
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'response' in error
    ) {
      const response = (
        error as {
          response?: {
            status?: number;
          };
        }
      ).response;

      if (response?.status === 401) {
        return null;
      }
    }

    throw error;
  }
}