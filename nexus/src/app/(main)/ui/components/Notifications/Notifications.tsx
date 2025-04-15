"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import type { Notification } from "@/lib/types/notifications";
import { NotificationCard } from "./notification-card";
import { cn } from "@/lib/utils";
import { RefreshCwIcon } from "lucide-react";

export default function Notifications() {
  const supabase = createClient();
  const { user } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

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
        setNotifications(notificationsData);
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
    }
  };

  const archiveNotification = async (notificationId: number) => {
    const { error } = await supabase.rpc("archive_notifications", { notification_ids: [notificationId] });

    if (error) {
      console.error("Error archiving notification:", error);
    } else {
      setNotifications((prev) => prev.filter((notif) => notif.id !== notificationId));
    }
  };

  const handleAction = async (notificationId: number, action: string) => {
    // Handle the notification action
    try {
      // Add your action handling logic here
      console.log(`Handling action ${action} for notification ${notificationId}`);
    } catch (error) {
      console.error("Error handling notification action:", error);
    }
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

  return (
    <div className="scrollbar-thin h-[calc(100vh-2rem)] border-r border-blackLighter bg-black text-white z-[800]">
      <div className="flex w-full items-center justify-between border-b border-blackLighter p-5">
        <h1 className="text-xl font-bold">Notifications</h1>
        <div className="flex items-center gap-4">
          <div className="flex overflow-hidden rounded-lg bg-blackLight">
            <button
              onClick={() => setFilter("all")}
              className={cn("px-3 py-1 text-sm transition-colors", filter === "all" ? "bg-white text-black" : "text-gray-400 hover:text-white")}
            >
              All
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={cn("px-3 py-1 text-sm transition-colors", filter === "unread" ? "bg-white text-black" : "text-gray-400 hover:text-white")}
            >
              Unread
            </button>
          </div>
          {notifications.length > 0 && (
            <button onClick={fetchNotifications} className="text-sm text-gray-400 transition-colors hover:text-white">
              {/* <Image height={10} width={10} alt="refresh Icon" src={} /> */}
              <RefreshCwIcon className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-10 h-[calc(100%-3rem)] overflow-y-auto">
        {loading ? (
          <div className="flex justify-center p-5">
            <div className="h-8 w-8 animate-spin rounded-full border-t-2 border-white"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-gray-400">
            <p className="text-lg">No notifications</p>
            <p className="text-sm">{filter === "unread" ? `You've read all your notifications` : `You're all caught up!`}</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-blackLighter">
            {notifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onRead={markAsRead}
                onArchive={archiveNotification}
                onAction={handleAction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
