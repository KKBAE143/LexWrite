import { create } from "zustand";

interface SettingsState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  articleConfig: {
    style: "story-driven" | "formal";
    length: "short" | "medium" | "detailed";
    hook: "shocking-fact" | "question" | "story" | "quote";
  };
  setArticleConfig: (config: Partial<SettingsState["articleConfig"]>) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  currentStep: 1,
  setCurrentStep: (step) => set({ currentStep: step }),
  articleConfig: {
    style: "story-driven",
    length: "medium",
    hook: "shocking-fact",
  },
  setArticleConfig: (config) =>
    set((state) => ({
      articleConfig: { ...state.articleConfig, ...config },
    })),
}));
