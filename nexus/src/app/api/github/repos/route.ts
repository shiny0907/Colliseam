import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getGithubAccessToken } from "@/lib/auth";
const SECRET_KEY = process.env.JWT_SECRET_KEY;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  // const user_id = searchParams.get("user_id");
  const installation_id = searchParams.get("installation_id");

  // const token = req.headers.get("X-Custom-Authorization")?.split(" ")[1];

  // console.log("Token from GET:", token);
  // console.log("Getting repositories for user ID:", user_id);
  // if (!token) {
  //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // }

  // try {
  //   const decoded = jwt.verify(token, SECRET_KEY!);
  //   console.log("Token decoded:", decoded);
  // } catch (error) {
  //   return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  // }

  // console.log("Getting repositories for user ID:", user_id);
  console.log("Getting installation id:", installation_id);
  console.log("Getting repositories for installation id:", atob(installation_id!));
  // if (!user_id) {
  //   return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
  // }

  // Validate user_id to prevent injection attacks
  // if (!/^[a-zA-Z0-9_-]+$/.test(user_id)) {
  //   return NextResponse.json({ error: "Invalid user ID format" }, { status: 400 });
  // }

  try {
    // const accessToken = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-accesstoken?user_id=${user_id}`, {
    //   method: "GET",
    //   headers: {
    //     "X-Custom-Authorization": `Bearer ${process.env.JWT_SECRET}`, // Use a JWT signed with your private key
    //   },
    // });

    const accessToken = await getGithubAccessToken(atob(installation_id!));

    if (!accessToken || typeof accessToken !== "string") {
      return NextResponse.json({ error: "Failed to get GitHub token" }, { status: 500 });
    }

    // const accessToken = accessTokenData?.value?.token;
    console.log("Final access token:", accessToken);
    // console.log("Access token from GET:", accessTokenFetched.accessToken);
    const response = await fetch("https://api.github.com/installation/repositories", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    const data = await response.json();
    // console.log("Repositories:", data.repositories);
    return NextResponse.json(data.repositories, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: `Failed to get repositories (api): ${error}` }, { status: 500 });
  }
}
