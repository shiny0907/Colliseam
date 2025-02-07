import { StickyNote as StickyNoteType } from "@/lib/store/stickynotes";
import { useState, useEffect, useCallback } from "react";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { useStickyNotes } from "@/lib/store/stickynotes";
import { createClient } from "@/utils/supabase/client";
import Draggable from "react-draggable";

export default function StickyNote({ note, className }: { note: StickyNoteType; className?: string }) {
  const { updateStickyNote } = useStickyNotes();
  const supabase = createClient();
  const [localContent, setLocalContent] = useState(note.content);
  const [isFocused, setIsFocused] = useState(false);

  const debouncedUpdateNote = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (updatedNote: StickyNoteType) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          updateNote(updatedNote);
        }, 500);
      };
    })(),
    [],
  );

  useEffect(() => {
    setLocalContent(note.content);
  }, [note.content]);

  async function updateNote(updatedNote: StickyNoteType) {
    try {
      const { data, error } = await supabase
        .from("project_stickynotes")
        .update({
          title: updatedNote.title,
          content: updatedNote.content, // @ts-expect-error
          color: updatedNote.color,
          is_edited: true,
          is_pinned: updatedNote.is_pinned,
          width: updatedNote.width,
          height: updatedNote.height,
          x: updatedNote.x,
          y: updatedNote.y,
        })
        .eq("id", note.id);
      if (error) console.error(error);
    } catch (error) {
      console.error(error);
    }
  }

  const handleDrag = (_e: any, data: { x: number; y: number }) => {
    const updatedNote = { ...note, x: data.x, y: data.y };
    updateStickyNote(note.id, updatedNote);
    debouncedUpdateNote(updatedNote);
  };

  return (
    <Draggable
      defaultPosition={{ x: note.x || 0, y: note.y || 0 }}
      onDrag={handleDrag}
      onStop={handleDrag}
      handle=".drag-handle"
      bounds="parent"
    >
      <div
        style={{
          width: `${Math.min(note.width, 400)}px`,
          height: `${Math.min(note.height, 400)}px`,
        }}
        className={`rounded-3xl bg-sticky-default-bg text-black ${className} scrollbar-hidden flex flex-col p-2`}
      >
        <div className="drag-handle h-6 w-full cursor-move rounded-t-3xl bg-sticky-default-bg/50" />
        <textarea
          className={`scrollbar-hidden h-full max-h-full w-full max-w-full resize-none rounded-lg bg-transparent p-2 text-black focus:outline-none focus:ring-0 ${
            isFocused ? 'cursor-text' : 'cursor-default'
          }`}
          value={localContent}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => {
            const newContent = e.target.value;
            setLocalContent(newContent);
            const updatedNote = { ...note, content: newContent } as StickyNoteType;
            updateStickyNote(note.id, updatedNote);
            debouncedUpdateNote(updatedNote);
          }}
        />
      </div>
    </Draggable>
  );
}
