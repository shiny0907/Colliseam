import { NextResponse } from "next/server";

async function getInstallationAccessToken(installationId: string) {
  console.log("getInstallationAccessToken called.");
  const response = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_APP_PRIVATE_KEY}`, // Use a JWT signed with your private key
      Accept: "application/vnd.github.v3+json",
    },
  });

  const data = await response.json();
  console.log("Access token from getInstallationAccessToken:", data.token);
  return data.token; // This token is valid for 1 hour
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const installationId = searchParams.get("installation_id");
  console.log("Installation ID from GET:", installationId);

  if (!installationId) {
    return NextResponse.json({ error: "Installation ID is required" }, { status: 400 });
  }

  try {
    const accessToken = await getInstallationAccessToken(installationId);
    console.log("Access token from GET:", accessToken);
    const response = await fetch("https://api.github.com/installation/repositories", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    const data = await response.json();
    return NextResponse.json(data.repositories, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: `Failed to get repositories (api): ${error}` }, { status: 500 });
  }
}
