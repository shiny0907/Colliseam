import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const event = req.headers.get("x-github-event");
    const payload = await req.json();

    if (event !== "push") {
      return NextResponse.json({ message: "Unhandled event" }, { status: 200 });
    }

    const { repository, head_commit, installation } = payload;
    const owner = repository.owner.login;
    const repo = repository.name;

    // Check if README.md was modified
    if (!head_commit.modified.includes("README.md")) {
      return NextResponse.json({ message: "No README changes detected." }, { status: 200 });
    }

    const accessToken = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-accesstoken2?installation_id=${installation.id}`, {
      method: "GET",
      headers: {
        "X-Custom-Authorization": `Bearer ${process.env.JWT_SECRET}`, // Use a JWT signed with your private key
      },
    });
    const accessTokenFetched = await accessToken.json();
    console.log("Access token from GET:", accessTokenFetched.accessToken);

    // Fetch the latest README.md content
    const readmeResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessTokenFetched.accessToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (!readmeResponse.ok) {
      return NextResponse.json({ error: "Failed to fetch README.md" }, { status: 500 });
    }

    const readmeData = await readmeResponse.json();
    const content = Buffer.from(readmeData.content, "base64").toString("utf-8");

    // Check for #Colliseam in README.md
    const hasColliseam = content.includes("#Colliseam");

    // Send the event to console API
    await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        owner,
        repo,
        eventType: "README_UPDATED",
        timestamp: new Date().toISOString(),
        hasColliseam,
      }),
    });

    return NextResponse.json({ message: "README checked successfully!" }, { status: 200 });
  } catch (error) {
    console.error("Error handling webhook:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
