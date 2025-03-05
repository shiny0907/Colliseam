// @ts-nocheck: true
// supabase/functions/github-webhook/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req: Request) => {
  try {
    console.log("Edge function called. Request:", req);
    // Extract URL and validate agent parameter
    const url = new URL(req.url);
    const agent = url.searchParams.get("agent");
    console.log("Agent:", agent);

    if (agent !== "github") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { "Content-Type": "application/json" },
        status: 401,
      });
    }

    // Parse the payload
    const payload = await req.json();
    console.log("Received GitHub Webhook:", payload);

    // Check if the repository is public
    if (!payload.repository || payload.repository.private) {
      return new Response(JSON.stringify({ error: "Repository is private" }), {
        headers: { "Content-Type": "application/json" },
        status: 403,
      });
    }

    // Get the installation ID
    const installationId = payload.installation?.id;
    console.log("Installation ID:", installationId);
    if (!installationId) {
      return new Response(JSON.stringify({ error: "No installation ID found" }), {
        headers: { "Content-Type": "application/json" },
        status: 400,
      });
    }

    const accessToken = await fetch(`https://yerinlyysexrpzplasnt.supabase.co/functions/v1/github-gaccesstoken?installation_id=${installationId}`);
    const accessTokenData = await accessToken.json();
    console.log("Access Token Data:", accessTokenData.access_token);
    console.log("Access Token:", accessToken);

    // Fetch the README file from GitHub
    const repoOwner = payload.repository.owner.login;
    const repoName = payload.repository.name;

    const readmeResponse = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/contents/README.md`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessTokenData.access_token}`,
        Accept: "application/vnd.github.v3.raw",
      },
    });

    if (!readmeResponse.ok) {
      console.log("README file not found");
      return new Response(JSON.stringify({ error: "README file not found" }), {
        headers: { "Content-Type": "application/json" },
        status: 404,
      });
    }

    const readmeContent = await readmeResponse.text();

    // Check if README contains #Colliseam
    if (!readmeContent.includes("#Colliseam")) {
      console.log("README does not contain #Colliseam");
      return new Response(JSON.stringify({ error: "README does not contain #Colliseam" }), {
        headers: { "Content-Type": "application/json" },
        status: 400,
      });
    }
    console.log("README validated successfully!");
    return new Response(JSON.stringify({ message: "README validated successfully!" }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Error processing webhook:", error);
    return new Response(JSON.stringify({ error: `Internal Server Error: ${error.message}` }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
