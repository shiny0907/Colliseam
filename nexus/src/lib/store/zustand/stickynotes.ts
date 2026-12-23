import { create } from 'zustand';

export interface StickyNote {
    id: number;
    title: string | null;
    content: string;
    color: string | null;
    is_edited: boolean;
    is_pinned: boolean;
    creator: string;
    background: string | null;
    header: string | null;
    hover: boolean | null;
    style?: any;
    width: number;
    height: number;
    x: number;
    y: number;
    channel_parent: number;
}

interface StickyNoteState {
    notes: StickyNote[];
    addStickyNote: (note: StickyNote) => void;
    updateStickyNote: (id: number, note: StickyNote) => void;
    deleteStickyNote: (id: number) => void;
    pinStickyNote: (id: number) => void;
    unpinStickyNote: (id: number) => void;
    editStickyNote: (id: number, note: StickyNote) => void;
    setHover: (id: number, hover: boolean) => void;
    setWidth: (id: number, width: number) => void;
    setHeight: (id: number, height: number) => void;
    setPosition: (id: number, x: number, y: number) => void;
}

export const useStickyNotes = create<StickyNoteState>()((set) => ({
    notes: [],
    addStickyNote: (note) => set((state) => ({ notes: [...state.notes, note] })),
    updateStickyNote: (id, note) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? note : n)) })),
    deleteStickyNote: (id) => set((state) => ({ notes: state.notes.filter((n) => n.id !== id) })),
    pinStickyNote: (id) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, is_pinned: true } : n)) })),
    unpinStickyNote: (id) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, is_pinned: false } : n)) })),
    editStickyNote: (id, note) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, ...note } : n)) })),
    setHover: (id, hover) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, hover } : n)) })),
    setWidth: (id, width) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, width } : n)) })),
    setHeight: (id, height) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, height } : n)) })),
    setPosition: (id, x, y) => set((state) => ({ notes: state.notes.map((n) => (n.id === id ? { ...n, x, y } : n)) })),
}));