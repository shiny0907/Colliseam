"use client";
// Text you can double-click to change in place (or focus it and press Enter). Enter or clicking away saves, Esc cancels.
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

type Props = {
  value: string;
  label: string; // what it is, for screen readers: "Channel name"
  onSave: (next: string) => Promise<string>; // saves it and returns the text to show
  maxLength?: number;
  allowEmpty?: boolean;
  className?: string;
};

export default function InlineEdit({ value, label, onSave, maxLength = 60, allowEmpty = false, className }: Props) {
  const [shown, setShown] = useState(value);
  const [draft, setDraft] = useState<string | null>(null);
  const settled = useRef(false); // Enter and Esc also blur the field: only the first one counts
  useEffect(() => setShown(value), [value]);

  const start = () => {
    settled.current = false;
    setDraft(shown);
  };
  const cancel = () => {
    settled.current = true;
    setDraft(null);
  };
  const save = async () => {
    if (settled.current) return;
    const next = (draft ?? "").trim();
    cancel();
    if (next === shown || (!next && !allowEmpty)) return;
    const before = shown;
    if (next) setShown(next);
    try {
      setShown(await onSave(next));
    } catch {
      setShown(before);
      toast.error("Couldn't save that. Try again.");
    }
  };

  if (draft === null)
    return (
      <span
        role="button"
        tabIndex={0}
        title="Double-click to edit"
        aria-label={`${label}: ${shown}. Press Enter to edit`}
        onDoubleClick={start}
        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), start())}
        className={twMerge("-mx-1.5 block min-w-0 cursor-text touch-manipulation truncate rounded-md px-1.5 py-0.5 transition-colors hover:bg-blackLight", className)}
      >
        {shown}
      </span>
    );
  return (
    // the hidden copy of the text makes the field exactly as wide as what's in it
    <span className={twMerge("-mx-1.5 inline-grid min-w-0 max-w-[calc(100%+0.75rem)]", className)}>
      <span aria-hidden className="invisible col-start-1 row-start-1 min-w-[4ch] overflow-hidden whitespace-pre py-0.5 pl-1.5 pr-3">
        {draft || " "}
      </span>
      <input
        autoFocus
        size={1}
        value={draft}
        maxLength={maxLength}
        aria-label={label}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter" && !e.nativeEvent.isComposing) save();
          if (e.key === "Escape") cancel();
        }}
        className="col-start-1 row-start-1 w-full min-w-0 rounded-md bg-blackLight px-1.5 py-0.5 text-white outline outline-2 -outline-offset-2 outline-primary"
        style={{ font: "inherit", letterSpacing: "inherit" }}
      />
    </span>
  );
}
