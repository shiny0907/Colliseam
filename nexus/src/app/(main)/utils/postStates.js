import { create } from "zustand";

const usePostUpdate = create((set) => ({
    postUpdated: false,
    setPostUpdated: (value) => set({ postUpdated: value }),
}));

export { usePostUpdate };