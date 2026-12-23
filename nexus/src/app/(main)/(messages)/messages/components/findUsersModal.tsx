"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, Loader2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { handleMessageRequestNotification, createChat } from "@/lib/api/messages";
import { avatarUrl } from "@/ui/ds";

type Person = { id: string; username: string; full_name?: string; avatar_url?: string; aboutme?: { title?: string } };

// Figma: a search box with people under it, each with their role.
// Picking someone opens your chat with them, or starts one if there is none yet.
export default function FindUsersModal({ onClose }: { onClose?: () => void }) {
  const router = useRouter();
  const supabase = createClient();
  const user = useUser((state) => state.user);
  const inputRef = useRef<HTMLInputElement>(null);

  const [people, setPeople] = useState<Person[]>([]);
  const [existing, setExisting] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    (async () => {
      const {
        data: { user: me },
      } = await supabase.auth.getUser();
      if (!me) return setLoading(false);
      const [{ data: profiles }, chats] = await Promise.all([
        supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme").neq("id", me.id).order("username").limit(200),
        fetch(`/api/messages?userId=${me.id}`).then((r) => r.json()).catch(() => ({ chats: [] })),
      ]);
      const map: Record<string, number> = {};
      (chats.chats || []).forEach((c: any) => c.type === "direct_message" && c.participants?.[0] && (map[c.participants[0].id] = c.id));
      setExisting(map);
      setPeople((profiles as Person[]) || []);
      setLoading(false);
    })();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^@/, "");
    const list = q
      ? people.filter((p) => [p.full_name, p.username, p.aboutme?.title].some((v) => v?.toLowerCase().includes(q)))
      : people;
    // people you already talk to first
    return [...list].sort((a, b) => Number(!!existing[b.id]) - Number(!!existing[a.id]));
  }, [people, query, existing]);

  useEffect(() => setCursor(0), [query]);

  async function open(person: Person) {
    if (opening) return;
    const chatId = existing[person.id];
    if (chatId) {
      router.push(`/messages/u/${person.username}?type=direct_message&id=${btoa(String(chatId))}`);
      onClose?.();
      return;
    }
    try {
      setOpening(person.id);
      const result = await createChat([user?.id, person.id], "direct_message");
      if (!result?.chat?.id) throw new Error("No chat id");
      router.push(`/messages/u/${person.username}?type=direct_message&id=${btoa(String(result.chat.id))}`);
      handleMessageRequestNotification(user?.id!, person.id).catch(() => {});
      onClose?.();
      router.refresh();
    } catch {
      toast.error("Could not start the chat. Please try again.");
    } finally {
      setOpening(null);
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, results.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    }
    if (e.key === "Enter" && results[cursor]) {
      e.preventDefault();
      open(results[cursor]);
    }
  };

  useEffect(() => {
    document.getElementById(`person-${cursor}`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  return (
    <div className="flex max-h-[min(560px,80vh)] flex-col text-white" onKeyDown={onKeyDown}>
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <h2 className="ds-h2">New message</h2>
        <button onClick={onClose} className="ds-icon-btn ds-icon-btn-sm -mr-1.5" aria-label="Close">
          <X className="size-[18px]" strokeWidth={1.75} />
        </button>
      </div>

      <div className="px-5 pb-3">
        <label className="ds-search">
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people by name or role"
            aria-label="Search people"
            role="combobox"
            aria-expanded
            aria-controls="people-list"
            aria-activedescendant={results[cursor] ? `person-${cursor}` : undefined}
          />
        </label>
      </div>

      <ul id="people-list" role="listbox" className="scroll min-h-0 flex-1 overflow-y-auto px-2 pb-3">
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
          results.map((p, i) => (
            <li key={p.id} id={`person-${i}`} role="option" aria-selected={i === cursor}>
              <button
                onClick={() => open(p)}
                onMouseEnter={() => setCursor(i)}
                className={`ds-row w-full text-left ${i === cursor ? "ds-row-active" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={avatarUrl(p.avatar_url)} alt="" className="size-10 shrink-0 rounded-full object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{p.full_name || p.username}</span>
                  <span className="block truncate text-sm text-white/55">
                    {p.aboutme?.title ? `${p.aboutme.title} · ` : ""}@{p.username}
                  </span>
                </span>
                {opening === p.id ? (
                  <Loader2 className="size-4 animate-spin text-white/60" />
                ) : existing[p.id] ? (
                  <span className="ds-chip">
                    <MessageCircle className="size-3" strokeWidth={2} /> Open chat
                  </span>
                ) : null}
              </button>
            </li>
          ))
        ) : (
          <li className="px-6 py-10 text-center">
            <p className="font-semibold">No one matches “{query}”</p>
            <p className="mt-1 text-sm text-white/60">Try their name, @username or role.</p>
          </li>
        )}
      </ul>
    </div>
  );
}
