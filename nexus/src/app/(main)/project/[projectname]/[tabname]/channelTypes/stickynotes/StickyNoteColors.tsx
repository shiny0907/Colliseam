"use client";
import { StickyNote as StickyNoteType } from "@/lib/store/stickynotes";
import { useStickyNotes } from "@/lib/store/stickynotes";
import { StickyNoteColors as StickyNoteColorsType } from "./StickyNoteTypes";
import { createClient } from "@/utils/supabase/client";

export default function StickyNoteColors({ note, className }: { note: StickyNoteType; className?: string }) {
  const supabase = createClient();
  const { updateStickyNote } = useStickyNotes();

  async function handleColorChange(color: string) {
    try {
      const updatedNote = { ...note, color };
      // Update local state immediately
      updateStickyNote(note.id, updatedNote);
      
      // Update database
      const { error } = await supabase
        .from("project_stickynotes")
        .update({ color })
        .eq("id", note.id);
      if (error) throw error;
    } catch (error) {
      console.error("Error updating note color:", error);
      // Revert on error
      updateStickyNote(note.id, note);
    }
  }

  return (
    <div className={`${className} flex items-center space-x-1 rounded-xl bg-blackLighter p-1.5 text-white shadow-lg`}>
      {StickyNoteColorsType.map((color) => (
        <button
          key={color}
          style={{
            backgroundColor: `rgb(var(--${color}-bg))`,
          }}
          className={`h-5 w-5 rounded-md border-2 ${
            note.color === color ? "ring-2 ring-primary border-gray-300" : "border-gray-300/20"
          }`}
          onClick={() => handleColorChange(color)}
        />
      ))}
    </div>
  );
}
