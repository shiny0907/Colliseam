"use client";

import { useState, useEffect } from "react";
import { Check, Github } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/lib/store/zustand/user";
import { checkUserAuthGithubApp } from "@/lib/auth";

interface GithubAppAuthorizationProps {
  children: React.ReactNode;
}

export default function GithubAppAuthorization({ children }: GithubAppAuthorizationProps) {
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [showButton, setShowButton] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    const checkAuthorization = async () => {
      if (!user?.id) return;
      
      try {
        const isAuth = await checkUserAuthGithubApp({ user_id: user.id });
        setIsAuthorized(isAuth);
      } catch (error) {
        console.error("Error checking GitHub authorization:", error);
        setIsAuthorized(false);
      }
    };

    checkAuthorization();
  }, [user?.id]);

  useEffect(() => {
    if (isAuthorized === false) {
      const timer = setTimeout(() => {
        setShowButton(true);
      }, 1000); // Delay before button appears

      return () => clearTimeout(timer);
    }
  }, [isAuthorized]);

  if (isAuthorized === null) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-primary" />
          <p className="text-sm text-white/60">Checking your GitHub connection...</p>
        </div>
      </div>
    );
  }

  if (isAuthorized) return <>{children}</>;

  return <ConnectGithub />;
}

export function ConnectGithub() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 px-4 py-16 text-center text-white">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-blackLight">
        <Github size={30} strokeWidth={1.5} />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="ds-h1">Connect GitHub</h2>
        <p className="text-sm leading-6 text-white/70">
          Install the Colliseam GitHub app to turn your repositories into projects and to search GitHub from Explore. You choose which
          repositories it can see.
        </p>
      </div>
      <ul className="flex w-full flex-col gap-2 text-left">
        {["Read your public repositories", "Only the repositories you pick", "Remove it any time from GitHub settings"].map((t) => (
          <li key={t} className="ds-inset flex items-center gap-3 px-4 py-3 text-sm text-white/80">
            <Check size={16} strokeWidth={2} className="text-[#8FB4FF]" /> {t}
          </li>
        ))}
      </ul>
      <Link href={process.env.NEXT_PUBLIC_GITHUB_APP_URL || "#"} className="ds-btn ds-btn-secondary ds-btn-lg">
        <Github size={18} strokeWidth={2} /> Connect GitHub
      </Link>
    </div>
  );
}
