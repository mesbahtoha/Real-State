'use client';

import { create } from 'zustand';
import type { Admin } from '@/types/auth';

interface AuthState {
  admin: Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAdmin: (admin: Admin) => void;
  clearAuth: () => void;
  setLoading: (v: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  admin: null,
  isAuthenticated: false,
  isLoading: true,
  setAdmin: (admin) => set({ admin, isAuthenticated: true, isLoading: false }),
  clearAuth: () => set({ admin: null, isAuthenticated: false, isLoading: false }),
  setLoading: (v) => set({ isLoading: v }),
}));
