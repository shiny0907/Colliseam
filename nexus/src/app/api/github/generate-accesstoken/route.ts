import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const GITHUB_API_URL = "https://api.github.com/app/installations";
const SECRET_KEY = process.env.JWT_SECRET_KEY;

export async function GET(request: Request) {
  console.log("Generating Access Token");
  const { searchParams } = new URL(request.url);
  const token = request.headers.get("X-Custom-Authorization")?.split(" ")[1];
  const user_id = searchParams.get("user_id");

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY!);
    console.log("Token decoded:", decoded);
  } catch (error) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  console.log("Getting repositories for user ID:", user_id);
  if (!user_id) {
    return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
  }

  // Validate user_id to prevent injection attacks
  if (!/^[a-zA-Z0-9_-]+$/.test(user_id)) {
    return NextResponse.json({ error: "Invalid user ID format" }, { status: 400 });
  }

  try {
    console.log("User ID from GET:", user_id);

    const installationId = await getInstallationID(user_id!); // Store this in .env.local
    console.log("Installation ID:", installationId);
    if (!installationId) {
      return NextResponse.json({ error: "Missing installation ID" }, { status: 400 });
    }

    // Fetch JWT from the generate-jwt API
    const jwtResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-jwt`);
    // console.log("JWT Response:", jwtResponse);
    const { token: jwt } = await jwtResponse.json();
    console.log("JWT Token:", jwt);
    // Request the installation access token
    const response = await fetch(`${GITHUB_API_URL}/${installationId}/access_tokens`, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${jwt}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Colliseam",
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to generate access token" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ accessToken: data.token });
  } catch (error) {
    return NextResponse.json({ error: `Failed to generate access token: ${error}` }, { status: 500 });
  }
}

async function getInstallationID(user_id: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/install_id?user_id=${user_id}`);
  const data = await response.json();
  return data.installation_id;
}
