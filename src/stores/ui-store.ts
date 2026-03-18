import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Language } from "@/types";

type Theme = "light" | "dark" | "system";

interface UIState {
  language: Language;
  theme: Theme;
  sidebarOpen: boolean;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      language: "en",
      theme: "system",
      sidebarOpen: false,
      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    { name: "ui-store" }
  )
);
