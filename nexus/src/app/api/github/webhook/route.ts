import { NextResponse, NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const event = req.headers.get("x-github-event");

  if (event === "push" && body.ref === "refs/heads/main") {
    // Check if README contains "#Colliseam"
    const readmeUpdated = body.commits.some((commit: any) =>
      commit.modified.includes("README.md")
    );
    
    if (readmeUpdated) {
      console.log("README was updated. Checking for #Colliseam...");
      // Fetch the README and check for #Colliseam
    }
  }

  return NextResponse.json({ message: "Webhook received" }, { status: 200 });
}
