// @ts-nocheck: true
// github-token/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "jsr:@supabase/supabase-js@2.49.1";

serve(async (req: Request) => {
  try {
    // Basic auth check
    const url = new URL(req.url);
    const agent = url.searchParams.get("agent");

    if (agent !== "github" || agent !== "clsm") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { "Content-Type": "application/json" },
        status: 401,
      });
    }

    // Get installation ID from request
    const installationId = url.searchParams.get("installation_id");
    if (!installationId) {
      return new Response(JSON.stringify({ error: "Missing installation_id parameter" }), {
        headers: { "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Initialize Supabase client
    const supabase = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

    const now = Math.floor(Date.now() / 1000); // Current time in seconds

    // Fetch stored token from KV table
    const { data, error } = await supabase.from("kv").select("value").eq("key", installationId).single();

    if (error) {
      console.error("⚠️ Error fetching GitHub token from KV:", error.message);
    }

    // Check if we have a valid cached token
    if (data && data.value?.expires_at > now) {
      console.log("✅ Using cached GitHub access token");
      return new Response(JSON.stringify({ access_token: data.value.token }), { headers: { "Content-Type": "application/json" } });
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
      return new Response(JSON.stringify({ error: "Failed to generate GitHub token" }), {
        headers: { "Content-Type": "application/json" },
        status: 500,
      });
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.accessToken;
    const expiresAt = now + 3600; // Token expires in 1 hour

    // Store new token in Supabase KV
    await supabase.from("kv").upsert([
      {
        key: installationId,
        value: { token: accessToken, expires_at: expiresAt },
      },
    ]);

    console.log("✅ New GitHub token stored");

    return new Response(JSON.stringify({ access_token: accessToken }), { headers: { "Content-Type": "application/json" } });
  } catch (error) {
    console.error("Error processing request:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
