"use server";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  console.log("[API] GET /api/messages - Starting request");
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  console.log("[API] User ID:", userId);

  if (!userId) {
    console.log("[API] Error: No user ID provided");
    return Response.json({ error: "User ID is required" }, { status: 400 });
  }

  try {
    console.log("[API] Fetching chat participants data...");
    // Get all chats where the user is a participant
    const { data: participantData, error: participantError } = await supabase
      .from("chat_participants")
      .select(`
        chat_id,
        chats!inner (
          id,
          type,
          created_at,
          updated_at
        )
      `)
      .eq("user_id", userId)
      .not("chats.type", "eq", "discussion");

    if (participantError) {
      console.log("[API] Error fetching participants:", participantError);
      throw participantError;
    }

    console.log("[API] Found", participantData?.length, "chats");
    console.log("[API] Participant data:", participantData);

    // Get all participants for each chat
    const chatIds = participantData.map((p) => p.chat_id);
    const { data: allParticipants, error: allParticipantsError } = await supabase
      .from("chat_participants")
      .select(`
        chat_id,
        user_id,
        profiles!chat_participants_user_id_fkey (
          id,
          full_name,
          avatar_url,
          username
        )
      `)
      .in("chat_id", chatIds);

    if (allParticipantsError) {
      console.log("[API] Error fetching all participants:", allParticipantsError);
      throw allParticipantsError;
    }

    // Get the latest message for each chat
    const { data: latestMessages, error: messagesError } = await supabase
      .from("chat_messages")
      .select("*")
      .in("chat_id", chatIds)
      .order("created_at", { ascending: false });

    if (messagesError) {
      console.log("[API] Error fetching messages:", messagesError);
      throw messagesError;
    }

    console.log("[API] Latest messages:", latestMessages);

    // Combine the data
    const chatsWithDetails = participantData.map((participant) => {
      const chatParticipants = allParticipants.filter((p) => p.chat_id === participant.chat_id);
      const otherParticipants = chatParticipants.filter((p) => p.user_id !== userId).map((p) => p.profiles);
      const latestMessage = latestMessages.find((msg) => msg.chat_id === participant.chat_id);

      return {
        ...participant.chats,
        participants: otherParticipants,
        latestMessage,
      };
    });

    console.log("[API] Final response data:", chatsWithDetails);
    return Response.json({ chats: chatsWithDetails });
  } catch (error) {
    console.error("[API] Error in GET /api/messages:", error);
    return Response.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const supabase = createClient();
  const body = await request.json();
  const { participants, type = "direct_message" } = body;

  if (!participants || !Array.isArray(participants)) {
    return Response.json(
      { error: "Participants array is required" },
      { status: 400 }
    );
  }

  try {
    // Create new chat
    const { data: chatData, error: chatError } = await supabase
      .from("chats")
      .insert([
        {
          type,
          participants,
        },
      ])
      .select()
      .single();

    if (chatError) throw chatError;

    // Add participants to chat_participants table
    const participantPromises = participants.map((userId) =>
      supabase.from("chat_participants").insert([
        {
          user_id: userId,
          chat_id: chatData.id,
        },
      ])
    );

    await Promise.all(participantPromises);

    return Response.json({ chat: chatData });
  } catch (error) {
    console.error("Error creating chat:", error);
    return Response.json(
      { error: "Failed to create chat" },
      { status: 500 }
    );
  }
}
