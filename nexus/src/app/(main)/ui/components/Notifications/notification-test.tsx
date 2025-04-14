"use client";

import { useState } from "react";
import { useUser } from "@/lib/store/zustand/user";
import { createNotification, createBroadcastNotification } from "@/lib/api/notifications/notifications";
import type { NotificationType, NotificationPriority } from "@/lib/types/notifications";

const notificationTypes: NotificationType[] = [
  "follow",
  "like",
  "reply",
  "mention",
  "project_request",
  "project_invite",
  "project_update",
  "task_assigned",
  "task_completed",
  "milestone_reached",
  "deadline_approaching",
  "system_announcement",
];

const priorities: NotificationPriority[] = ["low", "medium", "high", "urgent"];

export default function NotificationTest({ className }: { className?: string }) {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<NotificationType>("system_announcement");
  const [priority, setPriority] = useState<NotificationPriority>("medium");
  const [title, setTitle] = useState("Test Notification");
  const [content, setContent] = useState("This is a test notification");
  const [isBroadcast, setIsBroadcast] = useState(false);

  const createTestNotification = async () => {
    if (!user) return;

    setLoading(true);
    try {
      if (isBroadcast) {
        await createBroadcastNotification({
          type,
          title,
          content,
          creatorId: user.id,
          priority,
          metadata: {
            test: true,
            timestamp: new Date().toISOString(),
          },
        });
      } else {
        await createNotification({
          type,
          title,
          content,
          receiverId: user.id,
          priority,
          metadata: {
            test: true,
            timestamp: new Date().toISOString(),
          },
        });
      }

      // Clear form
      setTitle("Test Notification");
      setContent("This is a test notification");
    } catch (error) {
      console.error("Error creating test notification:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div
      className={`${className ? className : "fixed bottom-4 right-4"} w-80 rounded-lg border border-gray-700 bg-blackLight p-4 text-white shadow-lg`}
    >
      <h3 className="mb-4 text-lg font-semibold">Create Test Notification</h3>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">
            <input
              type="checkbox"
              checked={isBroadcast}
              onChange={(e) => setIsBroadcast(e.target.checked)}
              className="mr-2 rounded border-gray-700 bg-black"
            />
            Send to all users
          </label>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as NotificationType)}
            className="w-full rounded border border-gray-700 bg-black px-3 py-2"
          >
            {notificationTypes.map((type) => (
              <option key={type} value={type}>
                {type.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as NotificationPriority)}
            className="w-full rounded border border-gray-700 bg-black px-3 py-2"
          >
            {priorities.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border border-gray-700 bg-black px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="h-20 w-full rounded border border-gray-700 bg-black px-3 py-2"
          />
        </div>

        <button
          onClick={createTestNotification}
          disabled={loading}
          className="w-full rounded bg-blue-500 px-4 py-2 font-medium text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Notification"}
        </button>
      </div>
    </div>
  );
}
