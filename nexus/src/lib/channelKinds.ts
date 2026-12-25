// What a project channel is. The database has a few spellings for the same kind ("chat" and "Chat",
// "sticky notes" and "Sticky Notes"), so everything reads the type through channelKind().
export type ChannelKind = "chat" | "discussion" | "kanban" | "sticky" | "other";

export function channelKind(type?: string | null): ChannelKind {
  const t = String(type || "").toLowerCase().replace(/[\s_-]+/g, "");
  if (t === "chat" || t === "text") return "chat";
  if (t === "discussion" || t === "discussions" || t === "forum") return "discussion";
  if (t === "kanban" || t === "taskboard" || t === "tasks" || t === "board") return "kanban";
  if (t === "stickynotes" || t === "stickynote" || t === "sticky" || t === "whiteboard") return "sticky";
  return "other";
}

/** A channel's name the way it's saved: chat channels are lowercase with dashes, like #design-feedback. */
export const cleanChannelName = (type: string | null | undefined, name: string) => (channelKind(type) === "chat" ? name.trim().toLowerCase().replace(/\s+/g, "-") : name.trim());

// the type written to the database for each kind, and how it's described when you make one
export const CHANNEL_KINDS: { kind: Exclude<ChannelKind, "other">; type: string; label: string; description: string }[] = [
  { kind: "chat", type: "chat", label: "Chat", description: "Talk in real time. Good for day-to-day questions." },
  { kind: "discussion", type: "Discussion", label: "Discussion", description: "Threads with a title, for ideas and decisions that need room." },
  { kind: "kanban", type: "Kanban", label: "Task board", description: "Columns of tasks with owners, due dates and priorities." },
  { kind: "sticky", type: "sticky notes", label: "Sticky notes", description: "A shared canvas for notes, sketches and pinned links." },
];
