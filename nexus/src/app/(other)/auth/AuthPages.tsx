"use client";

import { createClient } from "@/utils/supabase/client";
import { FaGithub, FaChevronLeft } from "react-icons/fa";
import { useState, useEffect } from "react";
import Link from "next/link";
import { signInWithGithub } from "@/app/login/action";

export function AuthorizeGithubPage() {
  const supabase = createClient();
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">Authorize Github</h1>
      <div>
        <AuthorizeGithubApp step2={false} />
      </div>
    </div>
  );
}

export default function AuthorizeGithubApp({ className, step2 }: { className?: string; step2?: boolean }) {
  const GITHUB_APP_URL = process.env.NEXT_PUBLIC_GITHUB_APP_URL;

  return (
    <>
      {!step2 ? (
        <Link
          href={GITHUB_APP_URL!}
          className={`${className} flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 py-2.5 hover:border-white/50 hover:bg-white/10`}
        >
          <FaGithub className="size-6" /> Authorize Github App to Continue
        </Link>
      ) : (
        <button
          onClick={() => {
            signInWithGithub();
          }}
          className={`${className} flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 py-2.5 hover:border-white/50 hover:bg-white/10`}
        >
          <FaGithub className="size-6" /> Link your Github Account to Colliseam to continue
        </button>
      )}
    </>
  );
}
