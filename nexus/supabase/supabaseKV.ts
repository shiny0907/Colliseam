// @ts-nocheck: true
// supabaseKV.ts
import { createClient } from "jsr:@supabase/supabase-js@2.49.1";

// Initialize Supabase client
const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

// const GITHUB_TOKEN_KEY = "github_access_token";

/**
 * Retrieves a valid GitHub access token from Supabase KV storage.
 * If the stored token is expired, it fetches a new one.
 * @param installationId - The GitHub App Installation ID
 * @returns {Promise<string>} - The valid access token
 */
export async function getGitHubAccessToken(installationId: number): Promise<string> {
  const now = Math.floor(Date.now() / 1000); // Current time in seconds

  // Fetch stored token from KV table
  const { data, error } = await supabase.from("kv").select("value").eq("key", installationId).single();

  if (error) {
    console.error("⚠️ Error fetching GitHub token from KV:", error.message);
  }

  if (data && data.value?.expires_at > now) {
    console.log("✅ Using cached GitHub access token");
    return data.value.token;
  }

  console.log("🔄 Fetching new GitHub access token...");

  // Request a new token from GitHub
  const tokenRes = await fetch(`https://colliseam.com/api/github/generate-accesstoken2?installation_id=${installationId}`, {
    method: "GET",
    headers: {
      "X-Custom-Authorization": `Bearer ${Deno.env.get("JWT_SECRET")}`,
      Accept: "application/json",
    },
  });

  if (!tokenRes.ok) {
    console.error("❌ GitHub Token Fetch Failed:", await tokenRes.text());
    throw new Error("Failed to generate GitHub token");
  }

  const tokenData = await tokenRes.json();
  const accessToken = tokenData.accessToken;
  const expiresAt = now + 3600; // Token expires in 1 hour

  // Store new token in Supabase KV
  await supabase.from("kv").upsert([{ key: installationId, value: { token: accessToken, expires_at: expiresAt } }]);

  console.log("✅ New GitHub token stored");

  return accessToken;
}
