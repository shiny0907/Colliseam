import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { mutedTypes, usePrefs } from "@/lib/prefs";

export function useUnreadNotifications() {
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useUser();
  const supabase = createClient();
  // count again when you turn a kind of notification on or off in Settings
  const prefs = usePrefs((st) => st.prefs);
  useEffect(() => {
    if (user && prefs) fetchUnreadCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefs]);

  useEffect(() => {
    if (!user) return;

    // Initial fetch
    fetchUnreadCount();

    // read or dismissed in the panel
    window.addEventListener("colliseam:notifications", fetchUnreadCount);

    // Subscribe to changes
    const channel = supabase
      .channel("unread-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        (payload) => {
          // Check if this notification is for the current user
          if (payload.new.receiver_id === user.id) {
            fetchUnreadCount();
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "notifications",
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          fetchUnreadCount();
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "notifications",
          filter: `receiver_id=eq.${user.id}`,
        },
        () => {
          fetchUnreadCount();
        },
      )
      .subscribe();

    return () => {
      window.removeEventListener("colliseam:notifications", fetchUnreadCount);
      supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchUnreadCount = async () => {
    if (!user) return;

    const [{ data }, prefs] = await Promise.all([
      supabase.from("notifications").select("type").eq("receiver_id", user.id).eq("is_read", false).eq("is_archived", false),
      usePrefs.getState().load(user.id),
    ]);
    // kinds you turned off in Settings > Notifications don't count
    const muted = mutedTypes(prefs);
    setUnreadCount(((data as any[]) || []).filter((n) => !muted.has(n.type)).length);
  };

  return unreadCount;
}
