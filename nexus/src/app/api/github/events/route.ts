import { NextRequest, NextResponse } from "next/server";

let events: any[] = []; // Temporary in-memory store

export async function GET() {
  console.log("Current events:", events);
  return NextResponse.json({ events }, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    console.log("Received event:", payload);
    events.unshift(payload); // Add new event to the top
    console.log("Current events:", events);
    // Keep only the latest 50 events
    if (events.length > 50) {
      events.pop();
    }

    return NextResponse.json({ message: "Event stored!" }, { status: 200 });
  } catch (error) {
    console.error("Error storing event:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
