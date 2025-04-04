import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface VisibilityState {
  isVisible: boolean;
  toggleVisibility: (visibility: boolean) => void;
}

export const useVisibility = create<VisibilityState>()(
  persist(
    (set) => ({
      isVisible: false,
      toggleVisibility: (visibility) => set({ isVisible: visibility }),
    }),
    {
      name: "visibility-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
