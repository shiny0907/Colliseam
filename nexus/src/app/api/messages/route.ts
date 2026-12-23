"use server";
import { createClient } from "@/utils/supabase/server";
import { supabase as serviceRole } from "@/utils/supabase/superclient";
import { NextResponse, NextRequest } from "next/server";

export async function GET(request: Request) {
  // console.log("[API] GET /api/messages - Starting request");
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  // console.log("[API] User ID:", userId);

  if (!userId) {
    // console.log("[API] Error: No user ID provided");
    return Response.json({ error: "User ID is required" }, { status: 400 });
  }

  try {
    // console.log("[API] Fetching chat participants data...");
    const { data: participantData, error: participantError } = await supabase
      .from("chat_participants")
      .select(
        `
        chat_id,
        chats!inner (
          id,
          type,
          name,
          created_at,
          updated_at
        )
      `,
      )
      .eq("user_id", userId)
      .not("chats.type", "eq", "discussion");

    if (participantError) {
      // console.log("[API] Error fetching participants:", participantError);
      throw participantError;
    }

    // console.log("[API] Found", participantData?.length, "chats");
    // console.log("[API] Participant data:", participantData);

    const chatIds = participantData.map((p) => p.chat_id);
    const { data: allParticipants, error: allParticipantsError } = await supabase
      .from("chat_participants")
      .select(
        `
        chat_id,
        user_id,
        profiles!chat_participants_user_id_fkey (
          id,
          full_name,
          avatar_url,
          username
        )
      `,
      )
      .in("chat_id", chatIds);

    if (allParticipantsError) {
      // console.log("[API] Error fetching all participants:", allParticipantsError);
      throw allParticipantsError;
    }

    // only the newest message of each chat (not every message ever sent), fetched side by side
    const latestRows = await Promise.all(
      chatIds.map((id) => supabase.from("chat_messages").select("*").eq("chat_id", id).order("created_at", { ascending: false }).limit(1)),
    );
    const failed = latestRows.find((r) => r.error);
    if (failed) throw failed.error;
    const latestMessages = latestRows.flatMap((r) => r.data || []);

    // console.log("[API] Latest messages:", latestMessages);

    const chatsWithDetails = participantData.map((participant) => {
      const chatParticipants = allParticipants.filter((p) => p.chat_id === participant.chat_id);
      const otherParticipants = chatParticipants.filter((p) => p.user_id !== userId).map((p) => p.profiles);
      const latestMessage = latestMessages.find((msg) => msg.chat_id === participant.chat_id);

      return {
        ...(participant.chats as any),
        participants: otherParticipants,
        latestMessage,
      };
    });

    // console.log("[API] Final response data:", chatsWithDetails);
    return Response.json({ chats: chatsWithDetails });
  } catch (error) {
    // console.error("[API] Error in GET /api/messages:", error);
    return Response.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  console.log("[API] POST /api/messages - Starting request");
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const participants = searchParams.get("participants");
  const typeParam = searchParams.get("type") || "direct_message";
  
  // Validate that type is one of the allowed values
  const validTypes = ["direct_message", "group", "project_chat", "discussion"] as const;
  type ChatType = typeof validTypes[number];
  
  // Check if the type is valid
  const type: ChatType = validTypes.includes(typeParam as ChatType) 
    ? (typeParam as ChatType) 
    : "direct_message";
    
  const participantsArray = participants ? participants.split(",") : [];

  // const { participants, type = "direct_message" } = await request.json();
  console.log("[API] Participants and type:", participantsArray, type);

  if (!participantsArray || !Array.isArray(participantsArray)) {
    return NextResponse.json({ error: "Participants array is required" }, { status: 400 });
  }
  // a group: you and 2 to 19 others, with an optional name
  const name = type === "group" ? (searchParams.get("name") || "").trim().slice(0, 50) || null : null;
  if (type === "group") {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user || !participantsArray.includes(user.id)) return NextResponse.json({ error: "You can only start groups you're in" }, { status: 403 });
    if (new Set(participantsArray).size < 3 || participantsArray.length > 20) return NextResponse.json({ error: "A group has 3 to 20 people" }, { status: 400 });
  }

  console.log("Participants array:", participantsArray)

  try {
    const { data: chatData, error: chatError } = await serviceRole.from("chats").insert([{ type, ...(name ? { name } : {}) } as any]).select().single();

    if (chatError) throw chatError;
    console.log("[API] Chat created in messages api:", chatData);
    const participantPromises = participantsArray.map(async (userId: string) => {
      const { data, error } = await serviceRole.from("chat_participants").insert([
        {
          user_id: userId,
          chat_id: chatData.id,
          chat_type: type,
        },
      ]);
      if (error) throw error;
      return data;
    });

    await Promise.all(participantPromises);
    console.log("[API] Participants created in messages api:", participants);

    return NextResponse.json({ chat: chatData });
  } catch (error) {
    // console.error("Error creating chat:", error);
    return NextResponse.json({ error: error }, { status: 500 });
  }
}
