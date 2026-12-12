import { create } from 'zustand';
import { authApi, setOnSessionExpired, tokenStorage, usersApi } from '../api';
import { User } from '../types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  setOnSessionExpired(() => {
    set({ user: null, isAuthenticated: false });
  });

  return {
    user: null,
    isLoading: true,
    isAuthenticated: false,

    init: async () => {
      try {
        const token = await tokenStorage.getAccess();
        if (token) {
          const me = await usersApi.getMe();
          set({ user: me as User, isAuthenticated: true });
        }
      } catch {
        await tokenStorage.clear();
        set({ user: null, isAuthenticated: false });
      } finally {
        set({ isLoading: false });
      }
    },

    login: async (email, password) => {
      const res = await authApi.login(email, password);
      await tokenStorage.set(res.accessToken, res.refreshToken);
      set({ user: res.user, isAuthenticated: true });
    },

    register: async (name, email, password) => {
      const res = await authApi.register(name, email, password);
      await tokenStorage.set(res.accessToken, res.refreshToken);
      set({ user: res.user, isAuthenticated: true });
    },

    logout: async () => {
      try {
        await authApi.logout();
      } catch {
        // Ignore network errors on logout; still clear local tokens
      }
      await tokenStorage.clear();
      set({ user: null, isAuthenticated: false });
    },

    refreshUser: async () => {
      const me = await usersApi.getMe();
      set({ user: me as User, isAuthenticated: true });
    },

    clearAuth: () => {
      set({ user: null, isAuthenticated: false });
    },
  };
});
