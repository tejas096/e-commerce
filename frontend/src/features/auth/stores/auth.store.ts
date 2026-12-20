import { create } from "zustand";
import type { SafeUser } from "../types/auth.types";

interface AuthState {
  user: SafeUser | null;
  oauthAuthenticated: boolean;
  setUser: (user: SafeUser) => void;
  setOAuthAuthenticated: (authenticated: boolean) => void;
  clearSession: () => void;
}

/** Client-side auth UI state populated by auth responses and GET /api/user. */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  oauthAuthenticated: false,
  setUser: (user) => set({ user, oauthAuthenticated: false }),
  setOAuthAuthenticated: (oauthAuthenticated) => set({ oauthAuthenticated }),
  clearSession: () => set({ user: null, oauthAuthenticated: false }),
}));
