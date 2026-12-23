"use client";

// App shell navigation.
// Desktop (md and up): a 72px rail on the left with the main pages, your projects and your profile.
// Phones: a top bar (logo, notifications, profile) and a bottom tab bar (Home, Explore, Create, Community, Messages).
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Modal, ModalContent, Tooltip, useDisclosure } from "@heroui/react";
import { Bell, House, LogOut, MessageCircle, Moon, Plus, Search, Settings, UserRound, Users, X } from "lucide-react";
import { twMerge } from "tailwind-merge";

import ColliseamLogo from "public/brand/c_logo.svg";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import Notifications from "@/app/(main)/ui/components/Notifications/Notifications";
import CreatePostOrProjectModal from "@/ui/components/global/PostOrProjectModal";
import { useGlobalState } from "@/lib/store/zustand/globalcontext";
import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";
import { useGithub } from "@/lib/store/zustand/github";
import { createClient } from "@/utils/supabase/client";
import { avatarUrl as toAvatarUrl } from "@/ui/ds";

const ICON = { size: 22, strokeWidth: 1.75 };

export const NAV = [
  { href: "/home", label: "Home", icon: House },
  { href: "/projects/discover", match: "/projects", label: "Explore", icon: Search },
  { href: "/community", label: "Community", icon: Users },
  { href: "/messages", label: "Messages", icon: MessageCircle },
];

export const tooltipClasses = {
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
  const create = useDisclosure();
  const [menuOpen, setMenuOpen] = useState(false);
  const avatar = toAvatarUrl(avatarUrl);

  // The panel state is saved in the browser; never start a page with it open, and close it when the page changes.
  useEffect(() => {
    setNotif(false);
    setMenuOpen(false);
    document.body.classList.remove("no-scrollbar");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Inside a chat on a phone the chat goes full screen (its header has a back arrow)
  const fullChat = pathname.startsWith("/messages/u/");
  const isActive = (item) => !notifOpen && pathname.startsWith(item.match || item.href);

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
              onClick={create.onOpen}
              aria-label="Create a post or project"
              className="mt-2 flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primaryHover"
            >
              <Plus size={22} strokeWidth={2.25} />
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
            <img src={avatar} alt="" className="size-10 rounded-full bg-blackLight object-cover" />
          </button>
        </div>
      </nav>

      {/* ---------- Phone top bar ---------- */}
      <header className={`fixed inset-x-0 top-0 z-[60] h-14 items-center justify-between border-b border-blackLighter bg-black/90 px-4 backdrop-blur md:hidden ${fullChat ? "hidden" : "flex"}`}>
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
            <img src={avatar} alt="" className="size-8 rounded-full bg-blackLight object-cover" />
          </button>
        </div>
      </header>

      {/* ---------- Phone bottom tab bar ---------- */}
      <nav className={`fixed inset-x-0 bottom-0 z-[60] h-16 items-stretch justify-around border-t border-blackLighter bg-black/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden ${fullChat ? "hidden" : "flex"}`}>
        {[NAV[0], NAV[1], null, NAV[2], NAV[3]].map((item) => {
          if (!item)
            return (
              <div key="create" className="flex flex-1 items-center justify-center">
                <button
                  onClick={create.onOpen}
                  aria-label="Create a post or project"
                  className="flex size-11 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primaryHover"
                >
                  <Plus size={22} strokeWidth={2.25} />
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
      {menuOpen && <ProfileMenu avatar={avatar} username={username} fullName={fullName} onClose={() => setMenuOpen(false)} />}

      <Modal
        isOpen={create.isOpen}
        onOpenChange={create.onOpenChange}
        size="4xl"
        hideCloseButton
        isDismissable={false}
        scrollBehavior="inside"
        placement="center"
        classNames={{ backdrop: "bg-black/70" }}
      >
        <ModalContent>{(onClose) => <CreatePostOrProjectModal onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}

function ProfileMenu({ avatar, username, fullName, onClose }) {
  const ref = useRef(null);
  const supabase = createClient();
  const { clearGithub } = useGithub();
  const [light, setLight] = useState(false);

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest(".profile-menu-toggle")) onClose();
    };
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [onClose]);

  const logout = async () => {
    await supabase.auth.signOut();
    clearGithub();
    window.location.href = "/login";
  };

  const row =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-blackLight hover:text-white";

  return (
    <div
      ref={ref}
      role="menu"
      className="fixed right-3 top-16 z-[70] w-[calc(100vw-24px)] max-w-72 rounded-2xl border border-blackLighter bg-[#151515] p-2 shadow-2xl md:bottom-3 md:left-[84px] md:right-auto md:top-auto"
    >
      <div className="flex items-center gap-3 p-3 pr-8">
        <img src={avatar} alt="" className="size-12 rounded-full bg-blackLight object-cover" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-white">{fullName || username}</p>
          {username && <p className="truncate text-sm text-white/60">@{username}</p>}
        </div>
      </div>
      <div className="px-1 pb-2">
        <Link href="/profile/edit" onClick={onClose} className="ds-btn ds-btn-tertiary ds-btn-block">
          Edit profile
        </Link>
      </div>
      <div className="border-t border-blackLighter pt-2">
        <Link href={`/profile/${username}`} onClick={onClose} className={row}>
          <UserRound size={18} strokeWidth={1.75} /> My profile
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
          <span className={twMerge("ml-auto flex h-5 w-9 items-center rounded-full p-0.5 transition-colors", light ? "bg-blackLighter" : "bg-primary")}>
            <span className={twMerge("size-4 rounded-full bg-white transition-transform", !light && "translate-x-4")} />
          </span>
        </button>
        <button className={twMerge(row, "text-danger hover:text-danger")} onClick={logout}>
          <LogOut size={18} strokeWidth={1.75} /> Log out
        </button>
      </div>
      <button onClick={onClose} aria-label="Close menu" className="ds-icon-btn ds-icon-btn-sm absolute right-2 top-2">
        <X size={16} />
      </button>
    </div>
  );
}
