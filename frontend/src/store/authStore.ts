import { create } from 'zustand';
import { User } from '../types';
import { auth, tokenStorage, RegisterData } from '../services/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,

  init: async () => {
    if (!tokenStorage.get()) {
      set({ isInitialized: true });
      return;
    }
    try {
      const user = await auth.me();
      set({ user, isAuthenticated: true, isInitialized: true });
    } catch {
      tokenStorage.clear();
      set({ isInitialized: true });
    }
  },

  login: async (email, password, rememberMe = false) => {
    set({ isLoading: true });
    try {
      const { token, user } = await auth.login(email, password);
      tokenStorage.set(token, rememberMe);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      const { token, user } = await auth.register(data);
      tokenStorage.set(token);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    tokenStorage.clear();
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (data) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...data } : null,
    }));
  },
}));
