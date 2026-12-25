"use client";

import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import {
  ArrowBigUp,
  AtSign,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardList,
  Flag,
  HeartHandshake,
  Mail,
  Megaphone,
  MessageSquare,
  PencilLine,
  Radar,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import type { NotificationProps } from "@/lib/types/notifications";
import { cn } from "@/lib/utils";

// One look per kind of notification: an icon and a tint for the small badge on the picture.
const KIND: Record<string, { icon: any; tint: string }> = {
  follow: { icon: UserPlus, tint: "bg-primary" },
  like: { icon: ArrowBigUp, tint: "bg-primary" },
  reply: { icon: MessageSquare, tint: "bg-primary" },
  mention: { icon: AtSign, tint: "bg-primary" },
  message: { icon: MessageSquare, tint: "bg-primary" },
  project_request: { icon: UsersRound, tint: "bg-[#8B5CF6]" },
  project_invite: { icon: Mail, tint: "bg-[#8B5CF6]" },
  project_update: { icon: PencilLine, tint: "bg-blackLighter" },
  task_assigned: { icon: ClipboardList, tint: "bg-[#F59E0B]" },
  task_completed: { icon: CheckCircle2, tint: "bg-[#16A34A]" },
  milestone_reached: { icon: Flag, tint: "bg-[#16A34A]" },
  deadline_approaching: { icon: CalendarClock, tint: "bg-danger" },
  system_announcement: { icon: Megaphone, tint: "bg-blackLighter" },
  project_match: { icon: Radar, tint: "bg-[#16A34A]" },
  endorsement: { icon: HeartHandshake, tint: "bg-[#DB2777]" },
};

export function shortTime(date: string | Date) {
  return formatDistanceToNowStrict(new Date(date))
    .replace(/ seconds?/, "s")
    .replace(/ minutes?/, "m")
    .replace(/ hours?/, "h")
    .replace(/ days?/, "d")
    .replace(/ months?/, "mo")
    .replace(/ years?/, "y");
}

export function NotificationCard({ notification, href, request, busy, onOpen, onRead, onArchive, onAction }: NotificationProps) {
  const kind = KIND[notification.type as string] || { icon: Bell, tint: "bg-blackLighter" };
  const Icon = kind.icon;
  const unread = !notification.is_read;

  const actions =
    notification.type === "project_request"
      ? request !== "pending"
        ? []
        : [
            { label: "Accept", action: "accept_request", cls: "ds-btn-primary" },
            { label: "Decline", action: "decline_request", cls: "ds-btn-tertiary" },
          ]
      : notification.type === "project_invite"
        ? [{ label: "Decline", action: "decline_invite", cls: "ds-btn-tertiary" }]
        : [];

  const markRead = () => {
    if (unread) onRead?.(notification.id);
  };
  // opens what it's about and closes the panel
  const open = () => {
    markRead();
    onOpen?.();
  };

  return (
    <div className={cn("group relative flex gap-3 px-5 py-4 transition-colors hover:bg-blackLight/60", unread && "bg-primary/[0.06]")}>
      {/* Picture with a small kind badge */}
      <div className="relative size-11 shrink-0">
        {notification.image_url ? (
          <img src={notification.image_url} alt="" className="size-11 rounded-full bg-blackLight object-cover" />
        ) : (
          <div className="flex size-11 items-center justify-center rounded-full bg-blackLight text-white/80">
            <Icon size={20} strokeWidth={1.75} />
          </div>
        )}
        {notification.image_url && (
          <span className={cn("absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full text-white ring-2 ring-black", kind.tint)}>
            <Icon size={11} strokeWidth={2.5} />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <p className={cn("min-w-0 flex-1 text-sm leading-5 text-white", unread ? "font-semibold" : "font-medium")}>{notification.title}</p>
          {/* The time; with a mouse over the row it turns into a quiet dismiss button in the same spot */}
          <div className="relative z-10 flex h-5 shrink-0 items-center gap-2">
            {/* @ts-ignore created_at is a string */}
            <span className="text-xs font-medium text-white/50 group-hover:invisible">{shortTime(notification.created_at)}</span>
            {onArchive && (
              <button
                onClick={() => onArchive(notification.id)}
                className="absolute right-0 top-1/2 hidden size-6 -translate-y-1/2 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-blackLighter hover:text-white group-hover:flex"
                title="Dismiss"
                aria-label="Dismiss notification"
              >
                <X size={14} strokeWidth={2} />
              </button>
            )}
          </div>
          {unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary group-hover:hidden" aria-label="Unread" />}
        </div>
        {notification.content && <p className="mt-0.5 line-clamp-2 text-sm leading-5 text-white/60">{notification.content}</p>}

        {(request === "accepted" || request === "declined") && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-white/60">
            {request === "accepted" ? <Check size={16} strokeWidth={1.75} /> : <X size={16} strokeWidth={1.75} />}
            {request === "accepted" ? "Accepted" : "Declined"}
          </p>
        )}

        {actions.length > 0 && (
          <div className="relative z-10 mt-3 flex w-fit gap-2">
            {notification.type === "project_invite" && href && (
              <Link href={href} onClick={open} className="ds-btn ds-btn-primary ds-btn-sm">
                View project
              </Link>
            )}
            {actions.map((a) => (
              <button key={a.action} disabled={busy} onClick={() => onAction?.(notification.id, a.action)} className={cn("ds-btn ds-btn-sm", a.cls)}>
                {a.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {href && <Link href={href} className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary" onClick={open} aria-label={notification.content || notification.title || "Open"} />}
    </div>
  );
}
