import { NextRequest, NextResponse } from "next/server";

let events: any[] = []; // Temporary event store

export async function GET() {
  console.log("Current events:", events);
  return NextResponse.json({ events }, { status: 200 });
}

export async function POST(req: NextRequest) {
  console.log("Webhook called!");
  try {
    const payload = await req.json();
    console.log("Received GitHub Event:", payload);

    // Store latest events
    events.unshift(payload);
    if (events.length > 50) events.pop(); // Keep only the latest 50

    // Extract event type
    const eventType = req.headers.get("x-github-event");
    console.log(`Received GitHub event type: ${eventType}`);

    // Check if it's a push event (for README updates)
    if (eventType === "push" && payload.ref === "refs/heads/main") {
      console.log("Checking for README updates...");
      await checkForColliseamTag(payload);
    }

    return NextResponse.json({ message: "Event stored!" }, { status: 200 });
  } catch (error) {
    console.error("Error handling webhook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

/**
 * Checks if #Colliseam is in the updated README
 */
async function checkForColliseamTag(payload: any) {
  const repoName = payload.repository?.name;
  const owner = payload.repository?.owner?.login;

  if (!repoName || !owner) {
    console.error("Missing repository or owner information.");
    return;
  }

  const readmeUrl = `https://raw.githubusercontent.com/${owner}/${repoName}/main/README.md`;

  try {
    const response = await fetch(readmeUrl);
    if (!response.ok) {
      console.log("README not found.");
      return;
    }

    const readmeText = await response.text();
    if (readmeText.includes("#Colliseam")) {
      console.log(`✅ #Colliseam found in ${repoName}!`);
      // You can now add this repo to your Colliseam project
    } else {
      console.log(`❌ #Colliseam not found in ${repoName}`);
    }
  } catch (error) {
    console.error("Error fetching README:", error);
  }
}
