"use client";

// App shell navigation.
// Desktop (md and up): a 72px rail on the left with the main pages, your projects and your profile.
// Phones: a top bar (logo, notifications, profile) and a bottom tab bar (Home, Explore, Create, Community, Messages).
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Tooltip } from "@heroui/react";
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  House,
  LogOut,
  MessageCircle,
  Moon,
  PenSquare,
  Plus,
  Search,
  Settings,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { twMerge } from "tailwind-merge";

import ColliseamLogo from "public/brand/c_logo.svg";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import Notifications from "@/app/(main)/ui/components/Notifications/Notifications";
import PostComposer from "@/ui/ds/composer/PostComposer";
import { useGlobalState } from "@/lib/store/zustand/globalcontext";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { useGithub } from "@/lib/store/zustand/github";
import { createClient } from "@/utils/supabase/client";
import { avatarUrl as toAvatarUrl, PresenceDot } from "@/ui/ds";
import usePresenceStore, { usePresence } from "@/lib/store/usePresenceStore";

const ICON = { size: 22, strokeWidth: 1.75 };

export const NAV = [
  { href: "/home", label: "Home", icon: House },
  { href: "/projects/discover", match: "/projects", also: "/search", label: "Explore", icon: Search },
  { href: "/community", label: "Community", icon: Users },
  { href: "/messages", label: "Messages", icon: MessageCircle },
];

export const tooltipClasses = {
  base: "rail-tip",
  content: "rounded-lg border border-blackLighter bg-black px-3 py-1.5 text-sm font-medium text-white shadow-xl",
};

function RailTip({ label, children }) {
  return (
    <Tooltip content={label} placement="right" offset={14} delay={150} closeDelay={0} classNames={tooltipClasses}>
      {children}
    </Tooltip>
  );
}

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white ring-2 ring-black">
      {count > 9 ? "9+" : count}
    </span>
  );
}

export default function LeftPanel({ uuid, avatarUrl, username, fullName }) {
  const pathname = usePathname() || "";
  const { isToggled: notifOpen, setToggled: setNotif } = useGlobalState();
  const unread = useUnreadNotifications();
  // Create: a small menu (Post or Project); Post opens the composer
  const [createMenu, setCreateMenu] = useState(null); // { rect, phone }
  const [composerOpen, setComposerOpen] = useState(false);
  const openCreate = (e, phone = false) => setCreateMenu(createMenu ? null : { rect: e.currentTarget.getBoundingClientRect(), phone });
  const [menuOpen, setMenuOpen] = useState(false);
  const avatar = toAvatarUrl(avatarUrl);
  // presence runs once for the whole app: your dot here, everyone's dots in Messages
  const initializePresence = usePresenceStore((s) => s.initializePresence);
  useEffect(() => {
    if (uuid) initializePresence(uuid);
  }, [uuid, initializePresence]);
  const { status: myStatus } = usePresence(uuid);
  // pictures and links never drag out as a ghost copy (CSS covers Chrome and Safari; this covers Firefox)
  useEffect(() => {
    const stop = (e) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el && !el.closest('[draggable="true"]') && el.closest("img, a")) e.preventDefault();
    };
    document.addEventListener("dragstart", stop);
    return () => document.removeEventListener("dragstart", stop);
  }, []);
  // rail tooltips would pop over an open menu
  useEffect(() => {
    document.body.toggleAttribute("data-rail-menu", !!(menuOpen || createMenu));
  }, [menuOpen, createMenu]);

  // The panel state is saved in the browser; never start a page with it open, and close it when the page changes.
  useEffect(() => {
    setNotif(false);
    setMenuOpen(false);
    document.body.classList.remove("no-scrollbar");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Inside a chat on a phone the chat goes full screen (its header has a back arrow)
  const fullChat = pathname.startsWith("/messages/u/");
  const isActive = (item) => !notifOpen && (pathname.startsWith(item.match || item.href) || (!!item.also && pathname.startsWith(item.also)));

  return (
    <>
      {/* ---------- Desktop rail ---------- */}
      <nav className="sticky top-0 z-[60] hidden h-[100dvh] w-[72px] shrink-0 flex-col items-center border-r border-blackLighter bg-black md:flex">
        <div className="no-scrollbar flex w-full flex-1 flex-col items-center gap-1 overflow-y-auto pb-4">
          <Link href="/home" className="flex h-[72px] w-full shrink-0 items-center justify-center" aria-label="Colliseam home">
            <Image src={ColliseamLogo} alt="" width={36} height={36} priority />
          </Link>

          {NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <RailTip key={item.href} label={item.label}>
                <Link
                  href={item.href}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={twMerge(
                    "flex size-11 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-blackLight hover:text-white",
                    active && "bg-blackLight text-white",
                  )}
                >
                  <Icon {...ICON} strokeWidth={active ? 2.25 : 1.75} />
                </Link>
              </RailTip>
            );
          })}

          <RailTip label="Notifications">
            <button
              onClick={() => setNotif(!notifOpen)}
              aria-label="Notifications"
              aria-expanded={notifOpen}
              className={twMerge(
                "relative flex size-11 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-blackLight hover:text-white",
                notifOpen && "bg-blackLight text-white",
              )}
            >
              <Bell {...ICON} strokeWidth={notifOpen ? 2.25 : 1.75} />
              <Badge count={unread} />
            </button>
          </RailTip>

          <RailTip label="Create">
            <button
              onClick={(e) => openCreate(e)}
              aria-label="Create"
              aria-haspopup="menu"
              aria-expanded={!!createMenu && !createMenu.phone}
              className="mt-2 flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primaryHover"
            >
              <Plus
                size={22}
                strokeWidth={2.25}
                className={`transition-transform duration-200 ${createMenu && !createMenu.phone ? "rotate-45" : ""}`}
              />
            </button>
          </RailTip>

          <LeftPnlProjects uuid={uuid} />
        </div>

        <div className="flex h-[72px] w-full shrink-0 items-center justify-center border-t border-blackLighter">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Your account"
            aria-expanded={menuOpen}
            className="profile-menu-toggle rounded-full ring-2 ring-transparent transition hover:ring-white/30"
          >
            <span className="relative block">
              <img src={avatar} alt="" className="size-10 rounded-full bg-blackLight object-cover" />
              <PresenceDot status={myStatus} size="md" />
            </span>
          </button>
        </div>
      </nav>

      {/* ---------- Phone top bar ---------- */}
      <header
        className={`fixed inset-x-0 top-0 z-[60] h-14 items-center justify-between border-b border-blackLighter bg-black/90 px-4 backdrop-blur md:hidden ${fullChat ? "hidden" : "flex"}`}
      >
        <Link href="/home" className="flex items-center gap-2" aria-label="Colliseam home">
          <Image src={ColliseamLogo} alt="" width={28} height={28} priority />
          <span className="text-base font-bold text-white">Colliseam</span>
        </Link>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setNotif(!notifOpen)}
            aria-label="Notifications"
            className={twMerge("ds-icon-btn relative", notifOpen && "bg-blackLight text-white")}
          >
            <Bell size={20} strokeWidth={1.75} />
            <Badge count={unread} />
          </button>
          <button onClick={() => setMenuOpen((v) => !v)} aria-label="Your account" className="profile-menu-toggle ml-1 rounded-full">
            <span className="relative block">
              <img src={avatar} alt="" className="size-8 rounded-full bg-blackLight object-cover" />
              <PresenceDot status={myStatus} size="sm" />
            </span>
          </button>
        </div>
      </header>

      {/* ---------- Phone bottom tab bar ---------- */}
      <nav
        className={`fixed inset-x-0 bottom-0 z-[60] h-16 items-stretch justify-around border-t border-blackLighter bg-black/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden ${fullChat ? "hidden" : "flex"}`}
      >
        {[NAV[0], NAV[1], null, NAV[2], NAV[3]].map((item) => {
          if (!item)
            return (
              <div key="create" className="flex flex-1 items-center justify-center">
                <button
                  onClick={(e) => openCreate(e, true)}
                  aria-label="Create"
                  aria-haspopup="menu"
                  aria-expanded={!!createMenu?.phone}
                  className="flex size-11 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primaryHover"
                >
                  <Plus size={22} strokeWidth={2.25} className={`transition-transform duration-200 ${createMenu?.phone ? "rotate-45" : ""}`} />
                </button>
              </div>
            );
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={twMerge(
                "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-white/50 transition-colors",
                active && "text-white",
              )}
            >
              <Icon size={22} strokeWidth={active ? 2.25 : 1.75} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* ---------- Notifications panel ---------- */}
      {notifOpen && (
        <>
          <button
            aria-label="Close notifications"
            className="fixed inset-0 z-[55] cursor-default bg-black/50 md:left-[72px]"
            onClick={() => setNotif(false)}
          />
          <aside className="ds-panel-in fixed bottom-16 left-0 right-0 top-14 z-[58] flex flex-col border-blackLighter bg-black md:bottom-0 md:left-[72px] md:right-auto md:top-0 md:w-[400px] md:border-r">
            <Notifications onClose={() => setNotif(false)} />
          </aside>
        </>
      )}

      {/* ---------- Account menu ---------- */}
      {menuOpen && <ProfileMenu avatar={avatar} username={username} fullName={fullName} status={myStatus} onClose={() => setMenuOpen(false)} />}

      {createMenu && (
        <CreateMenu
          anchor={createMenu.rect}
          phone={createMenu.phone}
          onClose={() => setCreateMenu(null)}
          onPost={() => {
            setCreateMenu(null);
            setComposerOpen(true);
          }}
        />
      )}
      {composerOpen && <PostComposer variant="modal" onClose={() => setComposerOpen(false)} />}
    </>
  );
}

// Two choices, each with a line saying what it is. Desktop: beside the + button. Phone: a sheet from the bottom.
function CreateMenu({ anchor, phone, onClose, onPost }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector("[role=menuitem]")?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const items = [...(ref.current?.querySelectorAll("[role=menuitem]") || [])];
        const i = items.indexOf(document.activeElement);
        items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
      }
    };
    const click = (e) => !ref.current?.contains(e.target) && !e.target.closest?.("[aria-haspopup=menu]") && onClose();
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", click);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("mousedown", click);
    };
  }, [onClose]);

  const item =
    "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left outline-none transition-colors hover:bg-blackLight focus-visible:bg-blackLight";
  const icon = "flex size-10 shrink-0 items-center justify-center rounded-full";
  const items = (
    <>
      <button role="menuitem" onClick={onPost} className={item}>
        <span className={twMerge(icon, "bg-primary text-white")}>
          <PenSquare size={18} strokeWidth={1.75} />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-white">Post</span>
          <span className="block text-sm text-white/60">Share an update, ask for feedback or show your work</span>
        </span>
      </button>
      <Link role="menuitem" href="/projects/create" onClick={onClose} className={item}>
        <span className={twMerge(icon, "bg-blackLighter text-white")}>
          <FolderPlus size={18} strokeWidth={1.75} />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-white">Project</span>
          <span className="block text-sm text-white/60">Start something and find people to build it with</span>
        </span>
      </Link>
    </>
  );

  if (phone)
    return (
      <>
        <div className="fixed inset-0 z-[65] bg-black/60 md:hidden" aria-hidden />
        <div
          ref={ref}
          role="menu"
          aria-label="Create"
          className="ds-sheet-in fixed inset-x-0 bottom-0 z-[66] rounded-t-3xl border-t border-blackLighter bg-[#151515] p-2 pb-[calc(1rem+env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="mx-auto mb-2 mt-1 h-1 w-10 rounded-full bg-blackLighter" />
          <p className="px-3 pb-1 pt-1 text-sm font-semibold text-white/60">Create</p>
          {items}
        </div>
      </>
    );

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Create"
      className="ds-panel-in fixed z-[70] hidden w-[320px] rounded-2xl border border-blackLighter bg-[#151515] p-1.5 shadow-2xl md:block"
      style={{ left: anchor.right + 12, top: Math.max(8, anchor.top - 8) }}
    >
      {items}
    </div>
  );
}

const STATUS_CHOICES = [
  { id: "auto", status: "active", label: "Active" },
  { id: "away", status: "away", label: "Away" },
  { id: "dnd", status: "dnd", label: "Do not disturb" },
  { id: "invisible", status: "offline", label: "Appear offline" },
];

// a dot the size of a menu icon (offline: an empty ring)
function StatusIcon({ status }) {
  const color = { active: "bg-[#22C55E]", away: "bg-[#F5A524]", dnd: "bg-[#F04848]" }[status];
  return (
    <span className="flex size-[18px] shrink-0 items-center justify-center">
      <span className={twMerge("size-2.5 rounded-full", color || "border-2 border-white/50")} />
    </span>
  );
}

function ProfileMenu({ avatar, username, fullName, status, onClose }) {
  const ref = useRef(null);
  const supabase = createClient();
  const { clearGithub } = useGithub();
  const [light, setLight] = useState(false);
  const [picking, setPicking] = useState(false);
  const choice = usePresenceStore((s) => s.choice);
  const setChoice = usePresenceStore((s) => s.setChoice);
  const current = STATUS_CHOICES.find((c) => c.id === choice) || STATUS_CHOICES[0];
  const statusLabel = choice === "auto" && status === "away" ? "Away (idle)" : current.label;

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest(".profile-menu-toggle")) onClose();
    };
    const esc = (e) => {
      if (e.key !== "Escape") return;
      if (picking) setPicking(false);
      else onClose();
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [onClose, picking]);

  const logout = async () => {
    await supabase.auth.signOut();
    clearGithub();
    window.location.href = "/login";
  };

  const row =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/80 transition-colors hover:bg-blackLight hover:text-white";

  return (
    <div
      ref={ref}
      role="menu"
      className="ds-panel-in fixed right-3 top-16 z-[70] w-[calc(100vw-24px)] max-w-72 rounded-2xl border border-blackLighter bg-[#151515] p-1.5 shadow-2xl md:bottom-3 md:left-[84px] md:right-auto md:top-auto"
    >
      {picking ? (
        <div className="ds-panel-in" role="radiogroup" aria-label="Your status">
          <div className="flex items-center gap-1 p-1 pb-2">
            <button type="button" onClick={() => setPicking(false)} className="ds-icon-btn ds-icon-btn-sm" aria-label="Back">
              <ArrowLeft size={18} strokeWidth={1.75} />
            </button>
            <p className="text-[15px] font-semibold text-white">Status</p>
          </div>
          <div className="-mx-1.5 border-t border-blackLighter px-1.5 pt-1.5">
            {STATUS_CHOICES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={c.id === choice}
                onClick={() => (setChoice(c.id), setPicking(false))}
                className={twMerge(row, c.id === choice && "text-white")}
              >
                <StatusIcon status={c.status} />
                <span className="flex-1">{c.label}</span>
                {c.id === choice && <Check size={16} strokeWidth={2.25} className="text-[#8FB4FF]" />}
              </button>
            ))}
          </div>
          <p className="px-3 pb-1.5 pt-2 text-xs leading-4 text-white/45">Active switches to Away after 5 minutes without activity.</p>
        </div>
      ) : (
        <>
          {/* who you are */}
          <Link
            href={`/profile/${username}`}
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl p-2.5 pr-9 transition-colors hover:bg-blackLight"
          >
            <span className="relative shrink-0">
              <img src={avatar} alt="" className="size-11 rounded-full bg-blackLight object-cover" />
              <PresenceDot status={status} size="lg" ring="border-[#151515]" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold text-white">{fullName || username}</span>
              {username && <span className="block truncate text-sm text-white/55">@{username}</span>}
            </span>
          </Link>
          <button onClick={onClose} aria-label="Close menu" className="ds-icon-btn ds-icon-btn-sm absolute right-2.5 top-2.5">
            <X size={16} />
          </button>
          {/* status: one row; the choices open on their own page */}
          <div className="-mx-1.5 mt-1 border-t border-blackLighter px-1.5 pt-1.5">
            <button type="button" className={row} onClick={() => setPicking(true)}>
              <StatusIcon status={status} />
              <span className="flex-1">{statusLabel}</span>
              <ChevronRight size={16} strokeWidth={2} className="text-white/40" />
            </button>
          </div>
          {/* places */}
          <div className="-mx-1.5 mt-1 border-t border-blackLighter px-1.5 pt-1.5">
            <Link href={`/profile/${username}`} onClick={onClose} className={row}>
              <UserRound size={18} strokeWidth={1.75} /> My profile
            </Link>
            <Link href="/profile/edit" onClick={onClose} className={row}>
              <PenSquare size={18} strokeWidth={1.75} /> Edit profile
            </Link>
            <Link href="/settings" onClick={onClose} className={row}>
              <Settings size={18} strokeWidth={1.75} /> Settings
            </Link>
            <button
              className={row}
              role="menuitemcheckbox"
              aria-checked={!light}
              onClick={() => {
                document.documentElement.classList.toggle("light");
                setLight((v) => !v);
              }}
            >
              <Moon size={18} strokeWidth={1.75} /> Dark mode
              <span
                className={twMerge(
                  "ml-auto flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
                  light ? "bg-blackLighter" : "bg-primary",
                )}
              >
                <span className={twMerge("size-4 rounded-full bg-white transition-transform", !light && "translate-x-4")} />
              </span>
            </button>
          </div>
          <div className="-mx-1.5 mt-1 border-t border-blackLighter px-1.5 pt-1.5">
            <button className={twMerge(row, "text-[#FF8080] hover:text-[#FF8080]")} onClick={logout}>
              <LogOut size={18} strokeWidth={1.75} /> Log out
            </button>
          </div>{" "}
        </>
      )}
    </div>
  );
}
