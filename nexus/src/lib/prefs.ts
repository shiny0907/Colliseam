"use client";
// Your notification and privacy choices. They live in profiles.settings (jsonb), so other people's pages can read
// them too: who may message you, who may invite you, whether you show up in Explore > People.
import { create } from "zustand";
import { createClient } from "@/utils/supabase/client";

export type Audience = "everyone" | "following" | "nobody";
export type NotifyKey = "messages" | "mentions" | "likes" | "follows" | "invites" | "requests" | "projects" | "tasks" | "alerts" | "vouches";

export type Prefs = {
  notify: Record<NotifyKey, boolean>;
  messages: Audience;
  invites: Audience;
  discoverable: boolean;
  alerts: string[]; // open roles you watch ("UX Researcher"); a project that starts looking for one notifies you
};

export const NOTIFY: { key: NotifyKey; label: string; description: string; types: string[] }[] = [
  { key: "messages", label: "Messages", description: "New direct messages and message requests", types: ["message", "message_request"] },
  { key: "mentions", label: "Mentions and replies", description: "Someone mentions you or replies to your post", types: ["mention", "reply", "comment"] },
  { key: "likes", label: "Likes", description: "Someone likes your post or reply", types: ["like", "upvote"] },
  { key: "follows", label: "New followers", description: "Someone starts following you", types: ["follow"] },
  { key: "invites", label: "Project invites", description: "Someone invites you to their project", types: ["project_invite"] },
  { key: "requests", label: "Requests to join", description: "Someone asks to join a project you run", types: ["project_request"] },
  { key: "projects", label: "Project news", description: "You're accepted into a project, and other news from your teams", types: ["project_update", "announcement"] },
  { key: "tasks", label: "Tasks", description: "A task is assigned to you", types: ["task_assigned", "task"] },
  { key: "alerts", label: "Project alerts", description: "A project starts looking for a role you're watching", types: ["project_match"] },
  { key: "vouches", label: "Vouches", description: "A teammate vouches for you", types: ["endorsement"] },
];

export const DEFAULT_PREFS: Prefs = {
  notify: { messages: true, mentions: true, likes: true, follows: true, invites: true, requests: true, projects: true, tasks: true, alerts: true, vouches: true },
  messages: "everyone",
  invites: "everyone",
  discoverable: true,
  alerts: [],
};

/** Fills in anything missing, so older or empty settings still read correctly. */
export function readPrefs(raw: unknown): Prefs {
  const s = raw && typeof raw === "object" ? (raw as Partial<Prefs>) : {};
  return { ...DEFAULT_PREFS, ...s, notify: { ...DEFAULT_PREFS.notify, ...(s.notify || {}) }, alerts: Array.isArray(s.alerts) ? s.alerts.filter((x) => typeof x === "string").slice(0, 10) : [] };
}

/** Notification types you turned off. */
export function mutedTypes(p: Prefs) {
  return new Set(NOTIFY.filter((n) => !p.notify[n.key]).flatMap((n) => n.types));
}

/** Whether `viewer` may reach someone whose choice is `who`, given whether that person follows the viewer. */
export function allowed(who: Audience, theyFollowViewer: boolean) {
  return who === "everyone" || (who === "following" && theyFollowViewer);
}

type Store = { id: string | null; prefs: Prefs | null; load: (id: string) => Promise<Prefs>; save: (patch: Partial<Prefs>) => Promise<void> };

export const usePrefs = create<Store>()((set, get) => ({
  id: null,
  prefs: null,
  load: async (id) => {
    if (get().id === id && get().prefs) return get().prefs!;
    const { data } = await createClient().from("profiles").select("settings").eq("id", id).maybeSingle();
    const prefs = readPrefs((data as any)?.settings);
    set({ id, prefs });
    return prefs;
  },
  // optimistic: the switch moves at once and goes back if saving fails
  save: async (patch) => {
    const { id, prefs } = get();
    if (!id || !prefs) return;
    const next = { ...prefs, ...patch, notify: { ...prefs.notify, ...(patch.notify || {}) } };
    set({ prefs: next });
    const { error } = await createClient().from("profiles").update({ settings: next } as any).eq("id", id);
    if (error) {
      set({ prefs });
      throw error;
    }
  },
}));
