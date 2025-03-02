import { NextResponse } from "next/server";

const GITHUB_API_URL = "https://api.github.com";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const owner = searchParams.get("owner");
    const repo = searchParams.get("repo");
    const user_id = searchParams.get("user_id");

    if (!owner || !repo) {
      return NextResponse.json({ error: "Missing owner or repo name" }, { status: 400 });
    }

    const accessToken = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-accesstoken?user_id=${user_id}`, {
      method: "GET",
      headers: {
        "X-Custom-Authorization": `Bearer ${process.env.JWT_SECRET}`, // Use a JWT signed with your private key
      },
    });
    const accessTokenFetched = await accessToken.json();
    // console.log("Access token from GET:", accessTokenFetched.accessToken);

    // Fetch the README file
    const readmeResponse = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repo}/readme`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessTokenFetched.accessToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Colliseam",
      },
    });

    if (readmeResponse.status === 404) {
      return NextResponse.json({ message: "No README file found", hasReadme: false });
    }
    if (!readmeResponse.ok) {
      return NextResponse.json({ error: "Failed to fetch README" }, { status: readmeResponse.status });
    }

    const readmeData = await readmeResponse.json();
    const readmeContent = Buffer.from(readmeData.content, "base64").toString("utf-8");

    // Check for #Colliseam
    const hasColliseamTag = readmeContent.includes("#Colliseam");

    return NextResponse.json({
      hasReadme: true,
      hasColliseamTag,
      message: hasColliseamTag ? "README contains #Colliseam" : "README does not contain #Colliseam",
      readmeContent: readmeContent,
    });
  } catch (error) {
    return NextResponse.json({ error: error }, { status: 500 });
  }
}
