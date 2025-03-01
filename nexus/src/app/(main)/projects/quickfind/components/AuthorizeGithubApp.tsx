"use client";

import { FaGithub, FaChevronLeft } from "react-icons/fa";

import Link from "next/link";
export default function AuthorizeGithubApp({ className }: { className?: string }) {
  const GITHUB_APP_URL = process.env.NEXT_PUBLIC_GITHUB_APP_URL;

  return (
    <Link
      href={GITHUB_APP_URL!}
      className={`${className} flex w-[47%] items-center justify-center gap-3 rounded-full border border-white/25 py-2.5 hover:border-white/50 hover:bg-white/10`}
    >
      <FaGithub className="size-6" /> Authorize Github App to Continue
    </Link>
  );
}
