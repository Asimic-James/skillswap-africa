import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { User, ActiveRole } from '../types';

interface AuthState {
  // ── State ────────────────────────────────────
  user:        User | null;
  accessToken: string | null;
  activeRole:  ActiveRole;
  isHydrated:  boolean;

  // ── Actions ──────────────────────────────────
  setAuth:       (user: User, token: string) => void;
  setActiveRole: (role: ActiveRole) => void;
  updateUser:    (partial: Partial<User>) => void;
  logout:        () => void;
  setHydrated:   () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    immer((set) => ({
      user:        null,
      accessToken: null,
      activeRole:  'client',
      isHydrated:  false,

      setAuth: (user, token) =>
        set((s) => {
          s.user        = user;
          s.accessToken = token;
          // Default role based on account type
          s.activeRole  = user.role === 'provider' ? 'provider' : 'client';
        }),

      setActiveRole: (role) =>
        set((s) => { s.activeRole = role; }),

      updateUser: (partial) =>
        set((s) => {
          if (s.user) Object.assign(s.user, partial);
        }),

      logout: () =>
        set((s) => {
          s.user        = null;
          s.accessToken = null;
          s.activeRole  = 'client';
        }),

      setHydrated: () =>
        set((s) => { s.isHydrated = true; }),
    })),
    {
      name:    'skillswap-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        user:        s.user,
        accessToken: s.accessToken,
        activeRole:  s.activeRole,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);

// ── Selectors (use these in components, not raw store slices) ───────────────
export const selectUser        = (s: AuthState) => s.user;
export const selectToken       = (s: AuthState) => s.accessToken;
export const selectActiveRole  = (s: AuthState) => s.activeRole;
export const selectIsLoggedIn  = (s: AuthState) => !!s.user && !!s.accessToken;
export const selectIsHydrated  = (s: AuthState) => s.isHydrated;