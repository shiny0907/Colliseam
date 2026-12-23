"use client";
// Explore > Add from GitHub: pick one of your repositories and turn it into a Colliseam project.
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useDisclosure } from "@heroui/react";
import { ExternalLink, Github, Lock, Search, Star } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { fetchRepositories } from "@/lib/api/github";
import AddRepoToColliseam from "../components/AddRepoToColliseam";
import { ConnectGithub } from "@/ui/components/auth/GithubAppAuthorization";

export const dynamic = "force-dynamic";

async function saveInstallation(installation_id: string, username: string) {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) return;
  const { error } = await supabase.from("github_installations").upsert({ user_id: data.user.id, github_username: username, installation_id });
  if (error) console.error("Error saving installation id:", error);
}

function AddFromGithub() {
  const searchParams = useSearchParams();
  const { user } = useUser();
  const [repos, setRepos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const installationParam = searchParams?.get("installation_id");

  // Coming back from GitHub with a new installation: remember it once.
  useEffect(() => {
    if (installationParam) saveInstallation(installationParam, user?.user_metadata?.user_name || "");
  }, [installationParam, user]);

  useEffect(() => {
    (async () => {
      const { data } = await createClient().auth.getUser();
      if (data?.user) setRepos((await fetchRepositories(data.user.id)) || []);
      setLoading(false);
    })();
  }, []);

  const shown = useMemo(
    () => repos.filter((r) => !query || [r.name, r.description].filter(Boolean).some((v: string) => v.toLowerCase().includes(query.toLowerCase()))),
    [repos, query],
  );

  if (!loading && !installationParam && repos.length === 0) return <ConnectGithub />;

  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-5 px-4 py-6 md:px-8">
      <div className="flex flex-col gap-1">
        <h2 className="ds-h2">Add from GitHub</h2>
        <p className="ds-meta">Pick a repository to turn it into a project people can find and join.</p>
      </div>
      <label className="ds-search">
        <Search size={18} strokeWidth={1.75} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your repositories" />
      </label>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="ds-card h-24 animate-pulse" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="ds-empty">
          <Github size={28} strokeWidth={1.5} className="text-white/40" />
          <p className="text-sm font-semibold text-white">No public repositories found</p>
          <p className="text-sm text-white/60">Make a repository public, or start a new one on GitHub.</p>
          <div className="mt-2 flex gap-2">
            <Link href={`https://github.com/${user?.user_metadata?.user_name || ""}?tab=repositories`} target="_blank" className="ds-btn ds-btn-tertiary ds-btn-sm">
              Your repositories
            </Link>
            <Link href="https://github.com/new" target="_blank" className="ds-btn ds-btn-primary ds-btn-sm">
              New repository
            </Link>
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((repo) => (
            <li key={repo.id}>
              <RepoRow repo={repo} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RepoRow({ repo }: { repo: any }) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [installationId, setInstallationId] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data: u } = await supabase.auth.getUser();
      if (!u?.user) return;
      const { data } = await supabase.from("github_installations").select("installation_id").eq("user_id", u.user.id).single();
      if (data) setInstallationId(btoa(data.installation_id));
    })();
  }, []);

  return (
    <>
      <div className="ds-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center md:p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blackLight text-white/80">
          <Github size={20} strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 truncate text-base font-semibold text-white">
            {repo.name}
            {repo.private && <Lock size={14} strokeWidth={2} className="text-white/50" />}
          </p>
          <p className="line-clamp-2 text-sm text-white/60">{repo.description || "No description"}</p>
          <p className="mt-1 flex items-center gap-3 text-xs text-white/50">
            {repo.language && <span>{repo.language}</span>}
            <span className="flex items-center gap-1">
              <Star size={12} strokeWidth={2} /> {repo.stargazers_count ?? 0}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {repo.html_url && (
            <Link href={repo.html_url} target="_blank" className="ds-icon-btn" aria-label="Open on GitHub" title="Open on GitHub">
              <ExternalLink size={18} strokeWidth={1.75} />
            </Link>
          )}
          <button onClick={onOpen} className="ds-btn ds-btn-primary">
            Make it a project
          </button>
        </div>
      </div>
      <AddRepoToColliseam isOpen={isOpen} onOpen={onOpen} onOpenChange={onOpenChange} repo={repo} installationId={installationId} />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AddFromGithub />
    </Suspense>
  );
}
