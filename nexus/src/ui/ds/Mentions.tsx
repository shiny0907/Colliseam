"use client";
// @mentions: typing @ in a chat, a reply or a post suggests people; picking one writes @username.
// Sending tells each person mentioned (lib/social notifyMentions), and @username shows as a profile link.
import Link from "next/link";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { blockedIds, MENTION, mentionedUsernames } from "@/lib/social";
import { Avatar, avatarUrl } from "@/ui/ds";

export type MentionPerson = { id: string; username: string; full_name: string | null; avatar_url: string | null };

// "@name" right before the caret, at the start or after a space or bracket
export const MENTION_AT_CARET = /(?:^|[\s(])@([\w.-]{0,30})$/;
export { mentionedUsernames };

/** A text with each @username turned into a link to that profile. */
export function withMentions(text: string, linkClass = "font-medium text-[#8FB4FF] hover:underline"): ReactNode {
  if (!text || !text.includes("@")) return text;
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(MENTION)) {
    const at = (m.index ?? 0) + m[1].length;
    parts.push(text.slice(last, at));
    parts.push(
      <Link key={at} href={`/profile/${m[2]}`} onClick={(e) => e.stopPropagation()} className={linkClass}>
        @{m[2]}
      </Link>,
    );
    last = at + m[2].length + 1;
  }
  parts.push(text.slice(last));
  return parts.map((p, i) => <Fragment key={i}>{p}</Fragment>);
}

// everyone you could mention, loaded once a page and shared by every composer on it
let cache: Promise<MentionPerson[]> | null = null;
let cacheFor: string | null = null;
function loadPeople(me: string | null) {
  if (!cache || cacheFor !== me) {
    cacheFor = me;
    cache = Promise.all([createClient().from("profiles").select("id, username, full_name, avatar_url").limit(1000), blockedIds(me)]).then(([{ data }, blocked]) =>
      (((data as any[]) || []) as MentionPerson[]).filter((p) => p.username && p.id !== me && !blocked.has(p.id)),
    );
  }
  return cache;
}

/** People matching what follows the @, the `first` ids (people in this chat or thread) ahead of everyone else. */
export function useMentionPeople(query: string | null, first: string[] = []) {
  const me = useUser((s) => s.user?.id) || null;
  const [people, setPeople] = useState<MentionPerson[]>([]);
  const wanted = query !== null;
  useEffect(() => {
    if (wanted) loadPeople(me).then(setPeople);
  }, [wanted, me]);
  const key = first.join(",");
  return useMemo(() => {
    if (query === null) return [];
    const q = query.toLowerCase();
    const near = new Set(first);
    const score = (p: MentionPerson) => {
      const u = p.username.toLowerCase();
      const n = (p.full_name || "").toLowerCase();
      if (!q) return near.has(p.id) ? 0 : 9;
      const hit = u.startsWith(q) ? 0 : n.startsWith(q) || n.split(/\s+/).some((w) => w.startsWith(q)) ? 1 : u.includes(q) || n.includes(q) ? 3 : -1;
      return hit < 0 ? -1 : hit + (near.has(p.id) ? 0 : 1);
    };
    return people
      .map((p) => ({ p, s: score(p) }))
      .filter((x) => x.s >= 0 && (q || x.s < 9 || first.length === 0))
      .sort((a, b) => a.s - b.s || a.p.username.localeCompare(b.p.username))
      .slice(0, 6)
      .map((x) => x.p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [people, query, key]);
}

/** The suggestion list, fixed to the screen so a card's or chat's overflow never cuts it off. */
export function MentionList({
  items,
  active,
  onPick,
  onHover,
  anchor,
  place = "above",
}: {
  items: MentionPerson[];
  active: number;
  onPick: (p: MentionPerson) => void;
  onHover: (i: number) => void;
  anchor: { left: number; top: number; bottom: number } | null;
  place?: "above" | "below";
}) {
  const list = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number } | null>(null);
  useLayoutEffect(() => {
    if (!anchor) return setPos(null);
    const width = 288;
    const left = Math.max(8, Math.min(anchor.left, window.innerWidth - width - 8));
    const need = items.length * 52 + 16;
    const roomBelow = window.innerHeight - anchor.bottom;
    const up = place === "above" ? anchor.top > need + 8 || anchor.top > roomBelow : roomBelow < need + 8 && anchor.top > roomBelow;
    setPos(up ? { left, bottom: window.innerHeight - anchor.top + 6 } : { left, top: anchor.bottom + 6 });
  }, [anchor, items.length, place]);
  if (!items.length || !pos || typeof document === "undefined") return null;
  return createPortal(
    <div ref={list} role="listbox" aria-label="People to mention" className="ds-menu fixed z-[1000] w-72" style={pos} onMouseDown={(e) => e.preventDefault()}>
      {items.map((p, i) => (
        <button
          key={p.id}
          type="button"
          role="option"
          aria-selected={i === active}
          onMouseEnter={() => onHover(i)}
          onClick={() => onPick(p)}
          className={`ds-menu-item py-2 ${i === active ? "bg-blackLight text-white" : ""}`}
        >
          <Avatar src={avatarUrl(p.avatar_url)} alt="" size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{p.full_name || p.username}</span>
            <span className="block truncate text-xs font-normal text-white/50">@{p.username}</span>
          </span>
        </button>
      ))}
    </div>,
    document.body,
  );
}

/**
 * @mentions for a plain textarea. Returns the menu to render and a key handler to call first in onKeyDown
 * (it returns true when it used the key). `first`: ids to suggest first.
 */
export function useTextareaMentions(value: string, setValue: (v: string) => void, ref: React.RefObject<HTMLTextAreaElement | null>, first: string[] = []) {
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [anchor, setAnchor] = useState<{ left: number; top: number; bottom: number } | null>(null);
  const items = useMentionPeople(query, first);

  // after every change or caret move, see whether the caret sits right after "@name"
  const check = () => {
    const el = ref.current;
    if (!el || el.selectionStart !== el.selectionEnd) return setQuery(null);
    const m = MENTION_AT_CARET.exec(el.value.slice(0, el.selectionStart));
    if (!m) return setQuery(null);
    setQuery(m[1]);
    const r = el.getBoundingClientRect();
    setAnchor({ left: r.left, top: r.top, bottom: r.bottom });
  };
  useEffect(check, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setActive(0), [query]);

  const pick = (p: MentionPerson) => {
    const el = ref.current;
    if (!el) return;
    const caret = el.selectionStart;
    const before = el.value.slice(0, caret).replace(/@[\w.-]*$/, `@${p.username} `);
    const next = before + el.value.slice(caret);
    setValue(next);
    setQuery(null);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(before.length, before.length);
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (query === null || !items.length) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length);
      return true;
    }
    if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      pick(items[active] || items[0]);
      return true;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setQuery(null);
      return true;
    }
    return false;
  };

  const menu = <MentionList items={query === null ? [] : items} active={active} onPick={pick} onHover={setActive} anchor={anchor} />;
  return { menu, onKeyDown, onSelect: check, onBlur: () => setTimeout(() => setQuery(null), 120) };
}
