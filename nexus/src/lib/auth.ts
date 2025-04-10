"use server";
import { createClient } from "@/utils/supabase/server";

export async function checkUserAuthGithubApp({ user_id }: { user_id: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("github_installations").select("id").eq("user_id", user_id).single();
  if (error) {
    console.error("Error checking installation ID:", error);
    return false;
  }
  return true;
}

export async function addGithubInstallation({ user_id, installation_id, github_username }: { user_id: string; installation_id: string; github_username: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("github_installations").upsert({ user_id, installation_id, github_username });
  if (error) {
    console.error("Error adding installation ID:", error);
    return false;
  }
  return true;
}

export async function getGithubInstallation({ user_id, installation_id }: { user_id: string; installation_id: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("github_installations").select("*").eq("user_id", user_id).eq("installation_id", installation_id).single();
  if (error) {
    console.error("Error getting installation ID:", error);
    return null;
  }
  return data;
}

export async function getGithubAccessToken(installation_id: string, forceRefresh: boolean = false) {
  try {
    if (!installation_id) {
      return {
        status: 400,
        body: { error: "Missing installation_id parameter" },
      };
    }

    // Initialize Supabase client
    const supabase = await createClient();

    const now = Math.floor(Date.now() / 1000); // Current time in seconds

    // Fetch stored token from KV table
    const { data, error } = await supabase.from("kv").select("value").eq("key", installation_id).single();

    if (error) {
      console.error("⚠️ Error fetching GitHub token from KV:", error.message);
    }

    // Check if we have a valid cached token and not forcing refresh
    // @ts-expect-error
    if (!forceRefresh && data && data.value?.expires_at > now && data.value?.token) {
      console.log("✅ Using cached GitHub access token");
      // @ts-expect-error
      return data?.value?.token;
    }
    console.log("🔄 Fetching new GitHub JWT token...");

    const generateJWT = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-jwt`);
    const jwtToken = await generateJWT.json();

    console.log("JWT Token fetched...", jwtToken);

    console.log("🔄 Fetching new GitHub access token...");

    const generateAccessToken = await fetch(`https://api.github.com/app/installations/${installation_id}/access_tokens`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwtToken.token}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    const accessTokenFetched = await generateAccessToken.json();
    console.log("🔄 New gitHub access token...", accessTokenFetched);

    // Store new token in Supabase KV table
    await supabase
      .from("kv")
      .upsert([{ key: installation_id, value: { token: accessTokenFetched.token, expires_at: now + 3600 }, updated_at: new Date().toISOString() }]);
    console.log("✅ GitHub access token fetched and stored");

    return accessTokenFetched.token;
  } catch (error) {
    console.error("Error processing request:", error);
    return {
      status: 500,
      body: { error: "Internal server error" },
    };
  }
}
