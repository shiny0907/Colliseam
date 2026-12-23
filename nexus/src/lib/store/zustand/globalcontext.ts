import { create } from "zustand";

// Whether the notifications panel is open. Not saved between visits: a page always starts with it closed.
interface GlobalState {
  isToggled: boolean;
  toggleState: () => void;
  setToggled: (open: boolean) => void;
}

export const useGlobalState = create<GlobalState>()((set) => ({
  isToggled: false,
  toggleState: () => set((state) => ({ isToggled: !state.isToggled })),
  setToggled: (open) => set({ isToggled: open }),
}));
