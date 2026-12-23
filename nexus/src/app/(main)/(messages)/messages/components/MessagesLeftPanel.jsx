"use client";
import { useState, useEffect, useMemo, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Modal, ModalContent, useDisclosure } from "@heroui/react";
import { Search, SquarePen, X, MessageCircle } from "lucide-react";
import FindUsersModal from "./findUsersModal";
import usePresenceStore from "@/lib/store/usePresenceStore";
import useChatStore from "@/lib/store/useChatStore";
import { avatarUrl, PresenceDot } from "@/ui/ds";
import ScrollRow from "@/ui/ds/ScrollRow";
import { useBlocked } from "@/lib/useBlocked";

const FILTERS = ["All", "Unread", "People", "Groups"];

// Figma "Messages / Final Version": search, Active row, Messages header, filters, rows.
export function chatHref(chat) {
  const other = chat.participants?.[0];
  return `/messages/u/${other?.username || chat.id}?type=${chat.type}&id=${btoa(String(chat.id))}`;
}

export function chatTitle(chat) {
  const people = chat.participants || [];
  if (chat.type === "direct_message") return people[0]?.full_name || people[0]?.username || "Chat";
  if (chat.name) return chat.name;
  return people.map((p) => (p.full_name || p.username || "").split(" ")[0]).join(", ") || "Group chat";
}

function listTime(date) {
  if (!date) return "";
  const d = new Date(date);
  const now = new Date();
  const days = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
  if (days === 0) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (days === 1) return "Yesterday";
  if (days < 7) return d.toLocaleDateString([], { weekday: "short" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

function ChatPicture({ chat, status }) {
  const people = chat.participants || [];
  if (chat.type !== "direct_message" && people.length > 1) {
    return (
      <div className="relative size-12 shrink-0">
        <img src={avatarUrl(people[0]?.avatar_url)} alt="" className="absolute left-0 top-0 size-8 rounded-full object-cover" />
        <img src={avatarUrl(people[1]?.avatar_url)} alt="" className="absolute bottom-0 right-0 size-8 rounded-full border-2 border-black object-cover" />
      </div>
    );
  }
  return (
    <div className="relative size-12 shrink-0">
      <img src={avatarUrl(people[0]?.avatar_url)} alt="" className="size-12 rounded-full object-cover" />
      <PresenceDot status={status} size="lg" ring="border-black group-hover:border-[#1C1C1C]" />
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-1 px-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-3">
          <div className="size-12 animate-pulse rounded-full bg-blackLight" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-blackLight" />
            <div className="h-3 w-3/4 animate-pulse rounded-full bg-blackLight" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MessagesLeftPanel() {
  const supabase = createClient();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeId = searchParams.get("id");
  const inChat = pathname.startsWith("/messages/u/");

  // presence starts once for the whole app (leftpanel); this list only reads it
  const { statusOf, peers } = usePresenceStore();
  const isUserOnline = (id) => statusOf(id) !== "offline";
  const { getTypingUsers, getUnreadCount, incrementUnread, clearUnread, initializeTypingChannel } = useChatStore();

  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [usersData, setUsersData] = useState([]);
  const [myId, setMyId] = useState(null);
  // chat id -> when you last opened it (kept in this browser, so a reload does not bring unread back)
  const [seen, setSeen] = useState({});
  useEffect(() => {
    try {
      setSeen(JSON.parse(localStorage.getItem("colliseam:lastRead") || "{}"));
    } catch {}
  }, []);
  const markSeen = (id) =>
    setSeen((s) => {
      const next = { ...s, [id]: new Date().toISOString() };
      try {
        localStorage.setItem("colliseam:lastRead", JSON.stringify(next));
      } catch {}
      return next;
    });
  const [loading, setLoading] = useState(true);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // The chats you are in, with the other people and the latest message
  // quiet: reload without the skeleton (a new group, a rename, someone adding you)
  const getDMs = async (quiet = false) => {
    try {
      if (!quiet) setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setMyId(user.id);
      const response = await fetch(`/api/messages?userId=${user.id}`);
      const data = await response.json();
      if (data.error) {
        console.error("[Messages] Could not load chats:", data.error);
        return;
      }
      setUsersData(data.chats || []);
    } catch (error) {
      console.error("[Messages] Could not load chats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getDMs();

    const getCurrentUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      return user;
    };

    // Keep the latest message and unread counts live
    const channel = supabase
      .channel("chat_updates")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, async (payload) => {
        const user = await getCurrentUser();
        if (!latest.current.some((c) => c.id === payload.new.chat_id)) return getDMs(true);
        setUsersData((prev) =>
          prev.map((chat) => {
            if (chat.id !== payload.new.chat_id) return chat;
            if (payload.new.sender_id !== user?.id) incrementUnread(chat.id);
            return { ...chat, latestMessage: payload.new };
          }),
        );
      })
      .subscribe();

    const typingCleanups = [];
    (async () => {
      const user = await getCurrentUser();
      if (user) usersData.forEach((chat) => typingCleanups.push(initializeTypingChannel(chat.id, user.id)));
    })();

    return () => {
      channel.unsubscribe();
      typingCleanups.forEach((cleanup) => cleanup && cleanup());
    };
  }, [usersData.length]);

  // Opening a chat reads it (and a chat the list doesn't have yet, like a group you just started, loads in)
  const latest = useRef(usersData);
  latest.current = usersData;
  useEffect(() => {
    if (!activeId) return;
    try {
      const id = Number(atob(activeId));
      clearUnread(id);
      markSeen(id);
      if (!loading && !latest.current.some((c) => c.id === id)) getDMs(true);
    } catch {}
  }, [activeId, loading]);

  useEffect(() => {
    const reload = () => getDMs(true);
    window.addEventListener("colliseam:chats", reload);
    return () => window.removeEventListener("colliseam:chats", reload);
  }, []);

  const unreadOf = (chat) => {
    if (activeId === btoa(String(chat.id))) return 0; // the chat you are looking at is read
    const live = getUnreadCount(chat.id);
    if (live > 0) return live;
    const last = chat.latestMessage;
    if (!last || last.sender_id === myId || last.read !== false) return 0;
    return seen[chat.id] && new Date(seen[chat.id]) >= new Date(last.created_at) ? 0 : 1;
  };

  const chats = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...usersData]
      .sort((a, b) => new Date(b.latestMessage?.created_at || b.created_at) - new Date(a.latestMessage?.created_at || a.created_at))
      .filter((chat) => {
        if (filter === "Unread" && !unreadOf(chat)) return false;
        if (filter === "People" && chat.type !== "direct_message") return false;
        if (filter === "Groups" && chat.type === "direct_message") return false;
        if (!q) return true;
        return (
          chatTitle(chat).toLowerCase().includes(q) ||
          chat.participants?.some((p) => p.username?.toLowerCase().includes(q)) ||
          chat.latestMessage?.content?.toLowerCase().includes(q)
        );
      });
  }, [usersData, filter, query, seen, myId, activeId]);

  // People you talk to, online first; never someone on either side of a block
  const blocked = useBlocked();
  const people = useMemo(() => {
    const map = new Map();
    usersData
      .filter((c) => c.type === "direct_message" && !(c.participants?.[0] && blocked.has(c.participants[0].id)))
      .sort((a, b) => new Date(b.latestMessage?.created_at || 0) - new Date(a.latestMessage?.created_at || 0))
      .forEach((c) => c.participants?.[0] && map.set(c.participants[0].id, { person: c.participants[0], chat: c }));
    return [...map.values()].sort((a, b) => Number(isUserOnline(b.person.id)) - Number(isUserOnline(a.person.id)));
  }, [usersData, peers, blocked]);
  const onlineCount = people.filter((p) => isUserOnline(p.person.id)).length;
  const totalUnread = usersData.filter((c) => unreadOf(c)).length;

  return (
    <>
      <nav
        className={`${inChat ? "hidden md:flex" : "flex"} h-full w-full shrink-0 flex-col border-r border-blackLighter bg-black text-white md:w-[320px] lg:w-[360px]`}
      >
        {/* Search */}
        <div className="flex h-[72px] shrink-0 items-center border-b border-blackLighter px-5">
          <label className="ds-search">
            <Search className="size-4 shrink-0" strokeWidth={1.75} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search messages" aria-label="Search messages" />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search" className="text-white/50 hover:text-white">
                <X className="size-4" strokeWidth={1.75} />
              </button>
            )}
          </label>
        </div>

        {/* Active, the header and filters stay put; only the chats below scroll */}
        <div className="shrink-0">
          {/* Active / recent people */}
          {people.length > 0 && !query && (
            <section className="border-b border-blackLighter px-5 pb-5 pt-4">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-sm font-semibold">{onlineCount ? "Active" : "Recent"}</h2>
                <span className="text-xs font-medium text-white/50">{onlineCount ? `${onlineCount} online` : `${people.length} people`}</span>
              </div>
              <div className="-mx-5">
              <ScrollRow className="gap-3 px-5">
                {people.map(({ person, chat }) => (
                  <Link key={person.id} href={chatHref(chat)} className="group flex w-14 shrink-0 flex-col items-center gap-1.5" title={person.full_name || person.username}>
                    <span className="relative">
                      <img
                        src={avatarUrl(person.avatar_url)}
                        alt=""
                        className="size-12 rounded-full object-cover ring-2 ring-transparent transition group-hover:ring-white/30"
                      />
                      <PresenceDot status={statusOf(person.id)} size="lg" />
                    </span>
                    <span className="w-full truncate text-center text-xs text-white/60 group-hover:text-white">{(person.full_name || person.username).split(" ")[0]}</span>
                  </Link>
                ))}
              </ScrollRow>
              </div>
            </section>
          )}

          {/* Messages header */}
          <div className="flex items-center justify-between px-5 pb-3 pt-5">
            <h1 className="ds-h2 flex items-center gap-2">
              Messages
              {totalUnread > 0 && <span className="ds-badge">{totalUnread}</span>}
            </h1>
            <button onClick={onOpen} className="ds-icon-btn ds-icon-btn-sm -mr-1.5" aria-label="New message" title="New message">
              <SquarePen className="size-[18px]" strokeWidth={1.75} />
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-1.5 px-5 pb-3">
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`ds-chip ${filter === f ? "ds-chip-active" : ""}`} aria-pressed={filter === f}>
                {f}
              </button>
            ))}
          </div>

        </div>

        <div className="scroll min-h-0 flex-1 overflow-y-auto pb-4">
          {/* Chat rows */}
          {loading ? (
            <ListSkeleton />
          ) : chats.length ? (
            <ul className="flex flex-col gap-0.5 px-2">
              {chats.map((chat) => {
                const active = activeId === btoa(String(chat.id));
                const unread = unreadOf(chat);
                const typing = getTypingUsers(chat.id).size > 0;
                const last = chat.latestMessage;
                const mine = last && last.sender_id === myId;
                return (
                  <li key={chat.id}>
                    <Link
                      href={chatHref(chat)}
                      onClick={() => clearUnread(chat.id)}
                      aria-current={active ? "page" : undefined}
                      className={`ds-row py-3 ${active ? "ds-row-active" : ""}`}
                    >
                      <ChatPicture chat={chat} status={chat.type === "direct_message" ? statusOf(chat.participants?.[0]?.id) : "offline"} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className={`truncate text-[15px] ${unread ? "font-bold" : "font-semibold"}`}>{chatTitle(chat)}</p>
                          <span className={`shrink-0 text-xs ${unread ? "font-semibold text-[#8FB4FF]" : "text-white/50"}`}>{listTime(last?.created_at)}</span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2">
                          <p className={`min-w-0 flex-1 truncate text-sm ${unread ? "font-medium text-white" : "text-white/60"}`}>
                            {typing ? <span className="text-[#8FB4FF]">typing...</span> : last ? `${mine ? "You: " : ""}${last.content}` : "No messages yet"}
                          </p>
                          {unread > 0 && <span className="ds-badge">{unread}</span>}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blackLight text-white/60">
                <MessageCircle className="size-5" strokeWidth={1.75} />
              </span>
              <p className="font-semibold">{query ? "No chats match" : filter === "All" ? "No messages yet" : `No ${filter.toLowerCase()} chats`}</p>
              <p className="mt-1 text-sm text-white/60">{query ? "Try a name or a word from the chat." : "Start a conversation with someone."}</p>
            </div>
          )}
        </div>
      </nav>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="md" hideCloseButton placement="center">
        <ModalContent className="ds-dialog">{(onClose) => <FindUsersModal onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}
