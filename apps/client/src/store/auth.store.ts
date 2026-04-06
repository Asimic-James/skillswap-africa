import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

interface User {
  id: string; name: string; role: string; tier: string;
}

interface AuthState {
  user:        User | null;
  accessToken: string | null;
  activeRole:  "client" | "provider";
  setUser:     (user: User, token: string) => void;
  setRole:     (role: "client" | "provider") => void;
  logout:      () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    immer((set) => ({
      user: null, accessToken: null, activeRole: "client",

      setUser: (user, token) =>
        set((s) => { s.user = user; s.accessToken = token; }),

      setRole: (role) =>
        set((s) => { s.activeRole = role; }),

      logout: () =>
        set((s) => { s.user = null; s.accessToken = null; }),
    })),
    { name: "skillswap-auth",
      storage: createJSONStorage(() => localStorage) }
  )
);