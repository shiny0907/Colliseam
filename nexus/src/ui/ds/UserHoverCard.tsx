"use client";
// Hover a name or a picture to see who someone is, like on X: picture, name, @username, Follow
// (or Follow back / Following), their role, a short bio, skills, and following and follower counts.
// It opens after a short pause, above the name when there is room, and stays open while the pointer
// is on it. Touch screens skip it (a tap opens the profile).
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Loader2, MessageCircle } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { usePresence } from "@/lib/store/usePresenceStore";
import { openDirectChat } from "@/lib/openChat";
import { Avatar, avatarUrl } from "@/ui/ds";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import { useBlocked } from "@/lib/useBlocked";

type CardData = {
  id: string;
  username: string;
  name: string;
  avatar: string | null;
  title: string;
  subtitle: string;
  bio: string;
  skills: string[];
  followers: number;
  following: number;
  iFollow: boolean;
  followsMe: boolean;
};

// one fetch per person per page view
const cache = new Map<string, Promise<CardData | null>>();
export const forgetHoverCard = (username: string) => cache.delete(username.toLowerCase());

async function load(username: string, meId?: string): Promise<CardData | null> {
  const supabase = createClient();
  const { data: p } = await supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, skills").eq("username", username).maybeSingle();
  if (!p) return null;
  const [followers, following, mine, theirs] = await Promise.all([
    supabase.from("user_follows").select("follower_id", { count: "exact", head: true }).eq("followed_id", p.id),
    supabase.from("user_follows").select("followed_id", { count: "exact", head: true }).eq("follower_id", p.id),
    meId ? supabase.from("user_follows").select("followed_id").eq("follower_id", meId).eq("followed_id", p.id) : Promise.resolve({ data: [] as any[] }),
    meId ? supabase.from("user_follows").select("follower_id").eq("follower_id", p.id).eq("followed_id", meId) : Promise.resolve({ data: [] as any[] }),
  ]);
  const about = (p.aboutme || {}) as { title?: string; subtitle?: string; bio?: string };
  return {
    id: p.id,
    username: p.username || username,
    name: p.full_name || p.username || username,
    avatar: p.avatar_url,
    title: about.title || "",
    subtitle: about.subtitle || "",
    bio: about.bio || "",
    skills: (p.skills as string[]) || [],
    followers: followers.count || 0,
    following: following.count || 0,
    iFollow: !!mine.data?.length,
    followsMe: !!theirs.data?.length,
  };
}

const OPEN_DELAY = 450;
const CLOSE_DELAY = 220;
const WIDTH = 320;
const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));

export default function UserHoverCard({ username, children, className }: { username: string; children: ReactNode; className?: string }) {
  const anchor = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const openT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closeT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; above: boolean } | null>(null);
  const [data, setData] = useState<CardData | null | undefined>(undefined);
  const me = useUser((s) => s.user);
  const blocked = useBlocked();

  const show = useCallback(() => {
    clearTimeout(closeT.current);
    if (open) return;
    if (typeof window !== "undefined" && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    openT.current = setTimeout(() => {
      const key = username.toLowerCase();
      if (!cache.has(key)) cache.set(key, load(username, me?.id).catch(() => null));
      cache.get(key)!.then(setData);
      setOpen(true);
    }, OPEN_DELAY);
  }, [open, username, me?.id]);

  const hide = useCallback(() => {
    clearTimeout(openT.current);
    closeT.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  }, []);

  useEffect(() => () => (clearTimeout(openT.current), clearTimeout(closeT.current)), []);

  // above the name when it fits, otherwise below; never off screen
  useLayoutEffect(() => {
    if (!open || !anchor.current) return;
    const r = anchor.current.getBoundingClientRect();
    const h = card.current?.offsetHeight || 240;
    const above = r.top - h - 10 > 8;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - WIDTH - 8));
    setPos({ top: above ? r.top - h - 10 : r.bottom + 10, left, above });
  }, [open, data]);

  // close on scroll and Esc
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("scroll", close, true);
    document.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <>
      <span ref={anchor} onMouseEnter={show} onMouseLeave={hide} className={twMerge("inline-flex min-w-0", className)}>
        {children}
      </span>
      {open &&
        !(data && blocked.has(data.id)) &&
        createPortal(
          <div
            ref={card}
            onMouseEnter={() => clearTimeout(closeT.current)}
            onMouseLeave={hide}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={`About @${username}`}
            className="ds-popover ds-pop-in fixed z-[85] p-4"
            style={{ width: WIDTH, top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
          >
            {data === undefined ? <Skeleton /> : data === null ? <p className="text-sm text-white/60">This account doesn&apos;t exist.</p> : <Body d={data} isMe={me?.id === data.id} onNavigate={() => setOpen(false)} />}
          </div>,
          document.body,
        )}
    </>
  );
}

function Body({ d, isMe, onNavigate }: { d: CardData; isMe: boolean; onNavigate: () => void }) {
  const router = useRouter();
  const me = useUser((s) => s.user);
  const { status } = usePresence(d.id);
  const [opening, setOpening] = useState(false);
  const href = `/profile/${d.username}`;
  const role = [d.title, d.subtitle].filter(Boolean).join(" · ");

  const message = async () => {
    if (!me || opening) return;
    setOpening(true);
    try {
      router.push(await openDirectChat(me.id, d));
      onNavigate();
    } catch (e) {
      setOpening(false);
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <Link href={href} onClick={onNavigate} className="shrink-0">
          <Avatar src={avatarUrl(d.avatar)} alt={d.name} size="xl" status={status} ring="border-[#151515]" />
        </Link>
        <div className="flex items-center gap-2">
          {isMe ? (
            <Link href="/settings/profile" onClick={onNavigate} className="ds-btn ds-btn-secondary ds-btn-sm">
              Edit profile
            </Link>
          ) : (
            <>
              <button type="button" onClick={message} disabled={opening} className="ds-icon-btn ds-icon-btn-filled size-9" aria-label={`Message ${d.name}`} title="Message">
                {opening ? <Loader2 size={16} className="animate-spin" /> : <MessageCircle size={16} strokeWidth={1.75} />}
              </button>
              <UserFollowButton targetUsername={d.username} initialIsFollowing={d.iFollow} initialIsFollowed={d.followsMe} classNames={{ base: "ds-btn-sm min-w-[92px]" }} />
            </>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <Link href={href} onClick={onNavigate} className="block truncate text-base font-semibold leading-tight text-white hover:underline">
          {d.name}
        </Link>
        <p className="mt-0.5 flex items-center gap-2 text-sm text-white/55">
          <span className="truncate">@{d.username}</span>
          {d.followsMe && !isMe && <span className="shrink-0 rounded-md bg-blackLight px-1.5 py-0.5 text-xs font-medium text-white/70">Follows you</span>}
        </p>
      </div>

      {role && <p className="text-sm font-semibold text-white">{role}</p>}
      {d.bio && <p className="line-clamp-3 text-sm leading-5 text-white/75">{d.bio}</p>}

      {d.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {d.skills.slice(0, 4).map((s) => (
            <span key={s} className="ds-chip">
              {s}
            </span>
          ))}
          {d.skills.length > 4 && <span className="ds-chip text-white/50">+{d.skills.length - 4}</span>}
        </div>
      )}

      <div className="flex gap-4 text-sm">
        <Link href={href} onClick={onNavigate} className="hover:underline">
          <b className="font-semibold text-white">{fmt(d.following)}</b> <span className="text-white/55">following</span>
        </Link>
        <Link href={href} onClick={onNavigate} className="hover:underline">
          <b className="font-semibold text-white">{fmt(d.followers)}</b> <span className="text-white/55">{d.followers === 1 ? "follower" : "followers"}</span>
        </Link>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-3" aria-label="Loading">
      <div className="flex items-start justify-between">
        <div className="size-14 rounded-full bg-blackLight" />
        <div className="h-8 w-24 rounded-full bg-blackLight" />
      </div>
      <div className="h-4 w-40 rounded bg-blackLight" />
      <div className="h-3 w-24 rounded bg-blackLight" />
      <div className="h-3 w-full rounded bg-blackLight" />
      <div className="h-3 w-3/4 rounded bg-blackLight" />
    </div>
  );
}
