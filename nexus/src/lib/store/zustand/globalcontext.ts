import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface GlobalState {
  isToggled: boolean;
  toggleState: () => void;
}

export const useGlobalState = create<GlobalState>()(
  persist(
    (set) => ({
      isToggled: false,
      toggleState: () => set((state) => ({ isToggled: !state.isToggled })),
    }),
    {
      name: "global-state-storage", // unique name for the storage
      storage: createJSONStorage(() => localStorage), // use localStorage for persistence
    }
  )
);
