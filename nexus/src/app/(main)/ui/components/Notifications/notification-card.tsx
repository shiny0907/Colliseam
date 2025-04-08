"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { HiXMark, HiArchiveBox, HiEye } from "react-icons/hi2";
import type { NotificationProps } from "@/lib/types/notifications";
import { cn } from "@/lib/utils";

export function NotificationCard({ notification, onRead, onArchive, onAction }: NotificationProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getNotificationIcon = () => {
    switch (notification.type) {
      case "follow":
        return "👥";
      case "like":
        return "❤️";
      case "reply":
        return "💬";
      case "mention":
        return "@️";
      case "project_request":
        return "🤝";
      case "project_invite":
        return "📨";
      case "project_update":
        return "📝";
      case "task_assigned":
        return "📋";
      case "task_completed":
        return "✅";
      case "milestone_reached":
        return "🎯";
      case "deadline_approaching":
        return "⏰";
      case "system_announcement":
        return "📢";
      default:
        return "🔔";
    }
  };

  const getActions = () => {
    switch (notification.type) {
      case "project_request":
        return [
          {
            label: "Accept",
            onClick: () => onAction?.(notification.id, "accept_request"),
            variant: "primary",
          },
          {
            label: "Decline",
            onClick: () => onAction?.(notification.id, "decline_request"),
            variant: "danger",
          },
        ];
      case "project_invite":
        return [
          {
            label: "Join",
            onClick: () => onAction?.(notification.id, "accept_invite"),
            variant: "primary",
          },
          {
            label: "Decline",
            onClick: () => onAction?.(notification.id, "decline_invite"),
            variant: "secondary",
          },
        ];
      default:
        return [];
    }
  };

  const handleMarkAsRead = () => {
    if (!notification.is_read && onRead) {
      onRead(notification.id);
    }
  };

  return (
    <div
      className={cn("group relative flex items-start gap-4 p-4 transition-colors hover:bg-blackLight", !notification.is_read && "bg-blackLight/50")}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Priority indicator */}
      {notification.priority !== "medium" && (
        <div
          className={cn(
            "absolute bottom-0 left-0 top-0 w-1",
            notification.priority === "high" && "bg-orange-500",
            notification.priority === "urgent" && "bg-red-500",
          )}
        />
      )}

      {/* Icon */}
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blackLight text-lg">
        {notification.image_url ? (
          <Image src={notification.image_url} alt="" width={40} height={40} className="rounded-full" />
        ) : (
          getNotificationIcon()
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-grow">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-medium text-white">{notification.title}</h3>
            {notification.content && <p className="mt-1 text-sm text-gray-400">{notification.content}</p>}
          </div>
          {/* @ts-ignore */}
          <div className="flex-shrink-0 text-xs text-gray-500">{formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}</div>
        </div>

        {/* Actions */}
        <div className={cn("mt-2 flex items-center gap-3 transition-opacity", isHovered ? "opacity-100" : "opacity-0")}>
          {getActions().map((action, index) => (
            <button
              key={index}
              onClick={action.onClick}
              className={cn(
                "rounded px-2 py-1 text-xs transition-colors",
                action.variant === "primary" && "bg-blue-500 text-white hover:bg-blue-600",
                action.variant === "secondary" && "bg-gray-700 text-white hover:bg-gray-600",
                action.variant === "danger" && "bg-red-500 text-white hover:bg-red-600",
                action.variant === "default" && "bg-gray-800 text-white hover:bg-gray-700",
              )}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Control buttons */}
      <div
        className={cn(
          "absolute right-2 top-2 flex h-full place-items-end items-center justify-end gap-2 transition-opacity",
          isHovered ? "opacity-100" : "opacity-0",
        )}
      >
        {!notification.is_read && onRead && (
          <button onClick={handleMarkAsRead} className="p-1 text-gray-400 transition-colors hover:text-white" title="Mark as read">
            <HiEye className="h-4 w-4" />
          </button>
        )}
        {onArchive && (
          <button onClick={() => onArchive(notification.id)} className="p-1 text-gray-400 transition-colors hover:text-white" title="Archive">
            <HiArchiveBox className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Action URL */}
      {notification.action_url && <Link href={notification.action_url} className="absolute inset-0" onClick={handleMarkAsRead} />}
    </div>
  );
}
