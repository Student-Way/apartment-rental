import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  fetchCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  type LoginRequest,
  type RegisterRequest,
} from '@/api/authApi';

import type { User } from '@/types/user';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    payload: LoginRequest,
  ) => Promise<void>;
  register: (
    payload: RegisterRequest,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext =
  createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<User | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCurrentUser() {
      try {
        const currentUser =
          await fetchCurrentUser();

        if (!isMounted) {
          return;
        }

        setUser(currentUser);
      } catch (error) {
        console.error(
          'Не удалось определить текущего пользователя:',
          error,
        );

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadCurrentUser();

    return () => {
      isMounted = false;
    };
  }, []);

  async function login(
    payload: LoginRequest,
  ) {
    const response =
      await loginRequest(payload);

    setUser(response.user);
  }

  async function register(
    payload: RegisterRequest,
  ) {
    const response =
      await registerRequest(payload);

    setUser(response.user);
  }

  async function logout() {
    await logoutRequest();
    setUser(null);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth должен использоваться внутри AuthProvider',
    );
  }

  return context;
}