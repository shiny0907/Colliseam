"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Search, X, Loader2, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { handleMessageRequestNotification, createChat } from "@/lib/api/messages";
import { openDirectChat } from "@/lib/openChat";
import { allowed, readPrefs } from "@/lib/prefs";
import { avatarUrl } from "@/ui/ds";
import { useBlocked } from "@/lib/useBlocked";

type Person = { id: string; username: string; full_name?: string; avatar_url?: string; aboutme?: { title?: string }; settings?: unknown };
const MAX_GROUP = 19; // people besides you
const first = (p: Person) => (p.full_name || p.username).split(" ")[0];

// New message: pick one person to message them, or several to start a group (with a name, if you like).
// People you already talk to come first. Someone who doesn't take messages from you can't be picked,
// unless you already have a chat with them.
export default function FindUsersModal({ onClose }: { onClose?: () => void }) {
  const router = useRouter();
  const supabase = createClient();
  const user = useUser((state) => state.user);
  const inputRef = useRef<HTMLInputElement>(null);

  const [people, setPeople] = useState<Person[]>([]);
  const [existing, setExisting] = useState<Record<string, number>>({});
  const [fans, setFans] = useState<Set<string>>(new Set()); // people who follow you
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Person[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    (async () => {
      const {
        data: { user: me },
      } = await supabase.auth.getUser();
      if (!me) return setLoading(false);
      const [{ data: profiles }, { data: follows }, chats] = await Promise.all([
        supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, settings").neq("id", me.id).order("username").limit(200),
        supabase.from("user_follows").select("follower_id").eq("followed_id", me.id),
        fetch(`/api/messages?userId=${me.id}`).then((r) => r.json()).catch(() => ({ chats: [] })),
      ]);
      const map: Record<string, number> = {};
      (chats.chats || []).forEach((c: any) => c.type === "direct_message" && c.participants?.[0] && (map[c.participants[0].id] = c.id));
      setExisting(map);
      setFans(new Set(((follows as any[]) || []).map((r) => r.follower_id)));
      setPeople((profiles as Person[]) || []);
      setLoading(false);
    })();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const closed = (p: Person) => !existing[p.id] && !allowed(readPrefs(p.settings).messages, fans.has(p.id));
  const isPicked = (p: Person) => picked.some((x) => x.id === p.id);

  const blocked = useBlocked();
  const results = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^@/, "");
    const open = people.filter((p) => !blocked.has(p.id));
    const list = q ? open.filter((p) => [p.full_name, p.username, p.aboutme?.title].some((v) => v?.toLowerCase().includes(q))) : open;
    // people you already talk to first
    return [...list].sort((a, b) => Number(!!existing[b.id]) - Number(!!existing[a.id]));
  }, [people, query, existing, blocked]);

  useEffect(() => setCursor(0), [query]);

  const toggle = (p: Person) => {
    if (closed(p)) return toast.error(`${first(p)} ${readPrefs(p.settings).messages === "nobody" ? "isn't taking new messages" : "only takes messages from people they follow"}`);
    if (isPicked(p)) return setPicked((ps) => ps.filter((x) => x.id !== p.id));
    if (picked.length >= MAX_GROUP) return toast.error(`A group can have up to ${MAX_GROUP + 1} people`);
    setPicked((ps) => [...ps, p]);
    setQuery("");
    inputRef.current?.focus();
  };

  async function start() {
    if (busy || !picked.length || !user?.id) return;
    setBusy(true);
    try {
      if (picked.length === 1) {
        router.push(await openDirectChat(user.id, picked[0]));
      } else {
        const made = await createChat([user.id, ...picked.map((p) => p.id)], "group", name.trim() || undefined);
        const id = made?.chat?.id;
        if (!id) throw new Error((made as any)?.error || "Couldn't start the group. Try again.");
        picked.forEach((p) => handleMessageRequestNotification(user.id, p.id).catch(() => {}));
        router.push(`/messages/u/group?type=group&id=${btoa(String(id))}`);
        router.refresh();
      }
      onClose?.();
    } catch (e) {
      toast.error((e as Error).message || "Couldn't start the chat. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).dataset.groupName !== undefined) {
      if (e.key === "Enter") start();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, results.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      // typing narrows the list and Enter picks; with nothing typed, Enter starts the chat
      if (query.trim() && results[cursor]) toggle(results[cursor]);
      else if (picked.length) start();
      else if (results[cursor]) toggle(results[cursor]);
    }
    if (e.key === "Backspace" && !query && picked.length) setPicked((ps) => ps.slice(0, -1));
  };

  useEffect(() => {
    document.getElementById(`person-${cursor}`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const group = picked.length > 1;
  const action = !picked.length ? "Chat" : group ? `Start group of ${picked.length + 1}` : existing[picked[0].id] ? `Open chat with ${first(picked[0])}` : `Message ${first(picked[0])}`;

  return (
    <div className="flex max-h-[min(600px,85vh)] flex-col text-white" onKeyDown={onKeyDown}>
      <div className="flex items-center justify-between px-5 pb-1 pt-5">
        <h2 className="ds-h2">New message</h2>
        <button onClick={onClose} className="ds-icon-btn ds-icon-btn-sm -mr-1.5" aria-label="Close">
          <X className="size-[18px]" strokeWidth={1.75} />
        </button>
      </div>
      <p className="px-5 pb-3 text-sm text-white/60">Pick one person, or a few to start a group.</p>

      <div className="px-5 pb-3">
        <label className="ds-search h-auto min-h-10 flex-wrap gap-1.5 py-1.5">
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          {picked.map((p) => (
            <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 py-0.5 pl-0.5 pr-1.5 text-[13px] font-medium text-[#8FB4FF]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={avatarUrl(p.avatar_url)} alt="" className="size-5 rounded-full object-cover" />
              {first(p)}
              <button type="button" onClick={() => toggle(p)} className="grid size-4 place-items-center rounded-full hover:bg-white/10" aria-label={`Remove ${first(p)}`}>
                <X className="size-3" strokeWidth={2.25} />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={picked.length ? "Add more people" : "Search people by name or role"}
            aria-label="Search people"
            role="combobox"
            aria-expanded
            aria-controls="people-list"
            aria-activedescendant={results[cursor] ? `person-${cursor}` : undefined}
            className="min-w-[8rem] flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-white/40"
          />
        </label>
      </div>

      <ul id="people-list" role="listbox" aria-multiselectable className="scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="flex items-center gap-3 px-3 py-2.5">
              <div className="size-10 animate-pulse rounded-full bg-blackLight" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-3.5 w-1/3 animate-pulse rounded-full bg-blackLight" />
                <div className="h-3 w-1/2 animate-pulse rounded-full bg-blackLight" />
              </div>
            </li>
          ))
        ) : results.length ? (
          results.map((p, i) => {
            const on = isPicked(p);
            const off = closed(p);
            return (
              <li key={p.id} id={`person-${i}`} role="option" aria-selected={on} aria-disabled={off}>
                <button onClick={() => toggle(p)} onMouseEnter={() => setCursor(i)} className={`ds-row w-full text-left ${i === cursor ? "ds-row-active" : ""} ${off ? "opacity-50" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={avatarUrl(p.avatar_url)} alt="" className="size-10 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{p.full_name || p.username}</span>
                    <span className="block truncate text-sm text-white/55">
                      {off ? "Not taking messages from you" : `${p.aboutme?.title ? `${p.aboutme.title} · ` : ""}@${p.username}`}
                    </span>
                  </span>
                  {!off && (
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors ${on ? "border-primary bg-primary" : "border-white/30"}`} aria-hidden>
                      {on && <Check className="size-3 text-white" strokeWidth={3} />}
                    </span>
                  )}
                </button>
              </li>
            );
          })
        ) : (
          <li className="px-6 py-10 text-center">
            <p className="font-semibold">No one matches “{query}”</p>
            <p className="mt-1 text-sm text-white/60">Try their name, @username or role.</p>
          </li>
        )}
      </ul>

      <div className="flex flex-col gap-3 border-t border-blackLighter px-5 py-4">
        {group && (
          <label className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blackLight text-white/60">
              <UsersRound className="size-[18px]" strokeWidth={1.75} />
            </span>
            <input
              data-group-name
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 50))}
              placeholder={`Name the group (optional): ${picked.map(first).slice(0, 3).join(", ")}${picked.length > 3 ? "…" : ""}`}
              aria-label="Group name"
              className="ds-input min-w-0 flex-1"
            />
          </label>
        )}
        <button type="button" onClick={start} disabled={!picked.length || busy} className="ds-btn ds-btn-primary w-full disabled:opacity-40">
          {busy && <Loader2 className="size-4 animate-spin" />}
          {action}
        </button>
      </div>
    </div>
  );
}
