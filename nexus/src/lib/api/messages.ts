"use server"
import { createClient } from "@/utils/supabase/server"
import { createNotification } from "@/lib/api/notifications/notifications";

export async function createChat(participants: any, type: string) {
  console.log("Participants:", participants);
  console.log("Type:", type);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/messages?participants=${participants.join(",")}&type=${type}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
  