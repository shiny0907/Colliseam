import { create } from "zustand";
import { createClient } from "@/utils/supabase/client";

/* Who is around, for the dots on profile pictures and "Active 3h ago".
   Status: "active" | "away" | "dnd" | "offline".
   Your own choice is kept in the browser: "auto" (active, away after 5 idle minutes), "away", "dnd" or "invisible".
   Live data comes from Supabase realtime presence. The database has no last-seen column, so "last seen" is when
   someone left while you were here, or the time of their last message (passed in as a fallback). */

const CHOICE_KEY = "colliseam:status";
const IDLE_MS = 5 * 60 * 1000;
const DEMO = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").includes("localhost:54321");

let started = null; // the user id presence is running for

const usePresenceStore = create((set, get) => ({
  me: null,
  choice: "auto",
  idle: false,
  peers: {}, // user_id -> { status, online_at }
  lastSeen: {}, // user_id -> ISO time

  // Start once for the signed-in user. Safe to call from many places.
  initializePresence: async (userId) => {
    if (!userId || started === userId) return;
    started = userId;
    const supabase = createClient();
    let choice = "auto";
    try {
      choice = localStorage.getItem(CHOICE_KEY) || "auto";
    } catch {}
    set({ me: userId, choice });

    // idle: away after 5 minutes without input, or while the tab is hidden for that long
    let timer;
    const wake = () => {
      clearTimeout(timer);
      if (get().idle) set({ idle: false }), share();
      timer = setTimeout(() => (set({ idle: true }), share()), IDLE_MS);
    };
    ["pointerdown", "keydown", "pointermove", "focus"].forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
    wake();

    if (DEMO) {
      // the demo server has no realtime; it hands out a fixed picture of who is around
      const { data } = await supabase.rpc("demo_presence");
      const peers = {};
      const lastSeen = {};
      (data || []).forEach((p) => {
        if (p.status && p.status !== "offline") peers[p.user_id] = { status: p.status, online_at: new Date().toISOString() };
        if (p.last_seen) lastSeen[p.user_id] = p.last_seen;
      });
      set({ peers, lastSeen });
      return;
    }

    const channel = supabase.channel("online-users", { config: { presence: { key: userId } } });
    let joined = false;
    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const peers = {};
        Object.values(state)
          .flat()
          .forEach((p) => p?.user_id && (peers[p.user_id] = { status: p.status || "active", online_at: p.online_at }));
        set({ peers });
      })
      .on("presence", { event: "leave" }, ({ leftPresences }) => {
        const now = new Date().toISOString();
        set((s) => ({ lastSeen: { ...s.lastSeen, ...Object.fromEntries((leftPresences || []).map((p) => [p.user_id, now])) } }));
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") (joined = true), share();
      });

    function share() {
      if (DEMO || !joined) return;
      const s = get().myStatus();
      if (s === "offline") channel.untrack();
      else channel.track({ user_id: userId, status: s, online_at: new Date().toISOString() });
    }
    set({ share });
  },

  share: () => {},

  setChoice: (choice) => {
    try {
      localStorage.setItem(CHOICE_KEY, choice);
    } catch {}
    set({ choice });
    get().share();
  },

  // what others see for you
  myStatus: () => {
    const { choice, idle } = get();
    if (choice === "invisible") return "offline";
    if (choice === "away" || choice === "dnd") return choice;
    return idle ? "away" : "active";
  },

  statusOf: (userId) => {
    const s = get();
    if (!userId) return "offline";
    if (userId === s.me) return s.myStatus();
    return s.peers[userId]?.status || "offline";
  },

  isUserOnline: (userId) => get().statusOf(userId) !== "offline",
}));

// "Active now", "Away", "Do not disturb", "Active 3h ago", or "" when nothing is known
export function presenceText(status, lastSeen) {
  if (status === "active") return "Active now";
  if (status === "away") return "Away";
  if (status === "dnd") return "Do not disturb";
  if (!lastSeen) return "";
  const mins = Math.max(1, Math.round((Date.now() - new Date(lastSeen).getTime()) / 60000));
  if (mins < 60) return `Active ${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `Active ${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `Active ${days}d ago`;
  return "";
}

// Subscribe to one person's status and last-seen time
export function usePresence(userId, fallbackLastSeen) {
  const status = usePresenceStore((s) => (userId ? (userId === s.me ? s.myStatus() : s.peers[userId]?.status || "offline") : "offline"));
  const seen = usePresenceStore((s) => (userId ? s.lastSeen[userId] : null));
  const lastSeen = [seen, fallbackLastSeen].filter(Boolean).sort().pop() || null;
  return { status, lastSeen, text: presenceText(status, lastSeen) };
}

export default usePresenceStore;
