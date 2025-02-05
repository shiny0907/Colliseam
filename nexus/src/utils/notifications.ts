import { createClient } from "@/utils/supabase/client";
import { notificationHandler } from "./notification-handler";
import type { NotificationType, NotificationPriority } from "@/lib/types/notifications";

interface CreateNotificationParams {
  type: NotificationType;
  title: string;
  content?: string;
  receiverId: string;
  creatorId?: string;
  entityType?: string;
  entityId?: string;
  priority?: NotificationPriority;
  metadata?: Record<string, any>;
  actionUrl?: string;
  imageUrl?: string;
}

export async function createNotification({
  type,
  title,
  content,
  receiverId,
  creatorId,
  entityType,
  entityId,
  priority = 'medium',
  metadata = {},
  actionUrl,
  imageUrl,
}: CreateNotificationParams) {
  const supabase = createClient();

  const { data, error } = await supabase.rpc('create_notification', {
    p_type: type,
    p_title: title, // @ts-expect-error
    p_content: content,
    p_receiver_id: receiverId,
    p_creator_id: creatorId,
    p_entity_type: entityType,
    p_entity_id: entityId,
    p_priority: priority,
    p_metadata: metadata,
    p_action_url: actionUrl,
    p_image_url: imageUrl,
  }).select();

  if (error) {
    console.error('Error creating notification:', error);
    throw error;
  }

  // Play notification sound and notify subscribers
  notificationHandler.notify(data, title, content);

  return data;
}

// Example usage:
/*
await createNotification({
  type: 'project_invite',
  title: 'You've been invited to join Project X',
  content: 'John Doe has invited you to collaborate on Project X',
  receiverId: 'user-123',
  creatorId: 'john-123',
  entityType: 'project',
  entityId: 'project-x',
  priority: 'high',
  actionUrl: '/projects/x',
  imageUrl: 'https://example.com/project-x.png',
  metadata: {
    projectName: 'Project X',
    role: 'contributor'
  }
});
*/
