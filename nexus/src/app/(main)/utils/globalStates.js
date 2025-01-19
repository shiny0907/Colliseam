import { create } from "zustand";

const usePostUpdate = create((set) => ({
    postUpdated: false,
    setPostUpdated: (value) => set({ postUpdated: value }),
}));

const useFollowUpdate = create((set) => ({
    followUpdated: false,
    setFollowUpdated: (value) => set({ followUpdated: value }),
}));

export { usePostUpdate, useFollowUpdate };