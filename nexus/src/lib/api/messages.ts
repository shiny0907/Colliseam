"use server"
import { createClient } from "@/utils/supabase/server"
import { createNotification } from "@/lib/api/notifications/notifications";
export async function createChat(participants: any, type: string) {
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ participants, type }),
      });

      const data = await response.json();
      console.log("Data:", data);
      return data;
    } catch (error) {
      console.log(error);
    }
  }

export async function handleMessageRequestNotification(userID: string, recipientID: string) {
    await createNotification({
        type: "message",
        title: "New Message",
        content: "Someone sent you a message",
        receiverId: recipientID,
        creatorId: userID,
        entityType: "user",
        entityId: recipientID,
        priority: "medium",
        actionUrl: `/messages`,
    });
}
  