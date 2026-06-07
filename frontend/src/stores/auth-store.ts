"use client";

import { create } from "zustand";

interface AuthState {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken:
    typeof window === "undefined" ? null : localStorage.getItem("accessToken"),
  setAccessToken: (token) => {
    if (typeof window !== "undefined") {
      if (token) localStorage.setItem("accessToken", token);
      else localStorage.removeItem("accessToken");
    }

    set({ accessToken: token });
  },
}));
