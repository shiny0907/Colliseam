"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { mutedTypes, usePrefs } from "@/lib/prefs";
import type { Notification } from "@/lib/types/notifications";
import { NotificationCard } from "./notification-card";
import { cn } from "@/lib/utils";
import { BellOff, RefreshCw, X } from "lucide-react";
import { acceptRequest, declineRequest, type RequestStatus } from "@/lib/joinRequests";
import { notificationTargets, notificationsChanged, type NoteTargets } from "@/lib/notificationLinks";

export default function Notifications({ onClose }: { onClose?: () => void }) {
  const supabase = createClient();
  const { user } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  // where each one goes, and the join request behind "asked to join"
  const [targets, setTargets] = useState<NoteTargets>({ links: {}, requests: {} });
  const [busy, setBusy] = useState<number | null>(null);
  const ids = notifications.map((n) => n.id).join();
  useEffect(() => {
    if (!notifications.length) return;
    let live = true;
    notificationTargets(notifications).then((t) => live && setTargets(t));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  const fetchNotifications = async () => {
    setLoading(true);

    if (user) {
      let query = supabase
        .from("notifications")
        .select("*")
        .eq("receiver_id", user.id)
        .eq("is_archived", false)
        .order("created_at", { ascending: false });

      if (filter === "unread") {
        query = query.eq("is_read", false);
      }

      const { data: notificationsData, error: notificationsError } = await query;

      if (notificationsError) {
        console.error("Error fetching notifications:", notificationsError);
      }

      if (notificationsData) {
        // kinds you turned off in Settings > Notifications never show
        const muted = mutedTypes(await usePrefs.getState().load(user.id));
        setNotifications(notificationsData.filter((n: any) => !muted.has(n.type)));
      }
    }
    setLoading(false);
  };

  const markAsRead = async (notificationId: number) => {
    const { error } = await supabase.rpc("mark_notification_read", { notification_ids: [notificationId] });

    if (error) {
      console.error("Error marking notification as read:", error);
    } else {
      setNotifications((prev) =>
        prev.map((notif) => (notif.id === notificationId ? { ...notif, is_read: true, read_at: new Date().toISOString() } : notif)),
      );
      notificationsChanged();
    }
  };

  const archiveNotification = async (notificationId: number) => {
    const { error } = await supabase.rpc("archive_notifications", { notification_ids: [notificationId] });

    if (error) {
      console.error("Error archiving notification:", error);
    } else {
      setNotifications((prev) => prev.filter((notif) => notif.id !== notificationId));
      notificationsChanged();
    }
  };

  const handleAction = async (notificationId: number, action: string) => {
    if (action === "decline_invite") return archiveNotification(notificationId);
    const ask = targets.requests[notificationId];
    if (!ask || !user || busy) return;
    setBusy(notificationId);
    const show = (status: RequestStatus) =>
      setTargets((t) => ({ ...t, requests: { ...t.requests, [notificationId]: { ...ask, request: { ...ask.request, status } } } }));
    await (action === "accept_request" ? acceptRequest : declineRequest)(ask.project, ask.request, user.id, show);
    setBusy(null);
    markAsRead(notificationId);
  };

  const subscribeToNotifications = (userId: string) => {
    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `receiver_id=eq.${userId}`,
        },
        (payload) => {
          const newNotification = payload.new as Notification;
          if (!newNotification.is_archived) {
            setNotifications((prev) => [newNotification, ...prev]);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  useEffect(() => {
    fetchNotifications();

    if (user) {
      const unsubscribe = subscribeToNotifications(user.id);
      return () => {
        unsubscribe();
      };
    }
  }, [user, filter]);

  const markAllRead = async () => {
    const ids = notifications.filter((n) => !n.is_read).map((n) => n.id);
    if (!ids.length) return;
    const { error } = await supabase.rpc("mark_notification_read", { notification_ids: ids });
    if (error) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    notificationsChanged();
  };

  // Group into Today, This week and Earlier.
  const groups = (() => {
    const now = Date.now();
    const day = 86400000;
    const out: { label: string; items: Notification[] }[] = [
      { label: "Today", items: [] },
      { label: "This week", items: [] },
      { label: "Earlier", items: [] },
    ];
    for (const n of notifications) {
      // @ts-ignore created_at is a string
      const age = now - new Date(n.created_at).getTime();
      out[age < day ? 0 : age < 7 * day ? 1 : 2].items.push(n);
    }
    return out.filter((g) => g.items.length);
  })();
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="flex h-full min-h-0 flex-col bg-black text-white">
      <div className="flex flex-col gap-4 border-b border-blackLighter px-5 pb-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold leading-7">Notifications</h2>
          <div className="flex items-center gap-1">
            <button onClick={fetchNotifications} className="ds-icon-btn ds-icon-btn-sm" title="Refresh" aria-label="Refresh">
              <RefreshCw size={16} strokeWidth={1.75} />
            </button>
            {onClose && (
              <button onClick={onClose} className="ds-icon-btn ds-icon-btn-sm" title="Close" aria-label="Close notifications">
                <X size={18} strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="ds-tabs">
            {(["all", "unread"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={cn("ds-tab", filter === f && "ds-tab-active")}>
                {f === "all" ? "All" : "Unread"}
                {f === "unread" && unreadCount > 0 && filter !== "unread" && (
                  <span className="ds-badge ml-0.5 h-4 min-w-4 text-[10px] leading-4">{unreadCount}</span>
                )}
              </button>
            ))}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-sm font-medium text-[#8FB4FF] transition-colors hover:text-white">
              Mark all as read
            </button>
          )}
        </div>
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3 px-5 py-4">
                <div className="size-11 shrink-0 animate-pulse rounded-full bg-blackLight" />
                <div className="flex flex-1 flex-col gap-2 pt-1">
                  <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-blackLight" />
                  <div className="h-3 w-1/2 animate-pulse rounded-full bg-blackLight" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-8 py-16 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-blackLight text-white/70">
              <BellOff size={24} strokeWidth={1.75} />
            </div>
            <p className="text-base font-semibold">{filter === "unread" ? "No unread notifications" : "No notifications yet"}</p>
            <p className="text-sm text-white/60">{filter === "unread" ? "You have read everything." : "Follows, replies and project news will show up here."}</p>
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.label} className="pb-2">
              <h3 className="ds-overline px-5 pb-1 pt-4">{g.label}</h3>
              {g.items.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  href={targets.links[notification.id] || notification.action_url || undefined}
                  request={targets.requests[notification.id]?.request.status as RequestStatus | undefined}
                  busy={busy === notification.id}
                  onOpen={onClose}
                  onRead={markAsRead}
                  onArchive={archiveNotification}
                  onAction={handleAction}
                />
              ))}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
