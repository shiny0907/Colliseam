import { create } from "zustand";

interface ModalState {
  modal: boolean;
  setModal: (m: boolean) => void;
}

export const useModal = create<ModalState>()((set) => ({
  modal: false,
  setModal: (modal) => set((state) => ({ modal: modal })),
}));
