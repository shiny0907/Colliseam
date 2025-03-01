"use client";
import { useGithub } from "@/lib/store/github";
export default function QuickFindRepositories() {
  const { githubInstallationId } = useGithub();

  return (
    <div className="flex h-screen w-full flex-col p-4 text-white">
      <div className="flex w-full flex-col justify-center">
        <h1 className="text-3xl font-bold">View your Repositories</h1>
        <p className="text-white/50">
          Note: Your repository needs to be <span className="font-bold text-red-500">public</span> and include{" "}
          <span className="font-bold text-red-500">#Colliseam</span> in the README
        </p>
      </div>
    </div>
  );
}

async function getInstallationAccessToken(installationId: string) {
  const response = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_APP_PRIVATE_KEY}`, // Use a JWT signed with your private key
      Accept: "application/vnd.github.v3+json",
    },
  });

  const data = await response.json();
  return data.token; // This token is valid for 1 hour
}
