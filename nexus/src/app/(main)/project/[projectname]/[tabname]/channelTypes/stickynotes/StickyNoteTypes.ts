export const StickyNoteColors = [
    "sticky-default",
    "sticky-blue",
    "sticky-red",
    "sticky-purple",
] as const;

export type StickyNoteColor = typeof StickyNoteColors[number];
