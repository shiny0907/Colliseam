"use client";
import { useState } from "react";
import { Github, Loader2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { signInWithGithub } from "@/app/(accounts)/login/action";

export default function SignInWithGithubButton({ className }: { className?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className={twMerge("ds-btn ds-btn-tertiary h-11 w-full", className)}
      onClick={async () => {
        setBusy(true);
        try {
          await signInWithGithub();
        } catch (error) {
          console.error("Failed to sign in with GitHub:", error);
          setBusy(false);
        }
      }}
    >
      {busy ? <Loader2 className="size-5 animate-spin" /> : <Github className="size-5" strokeWidth={1.75} />}
      Continue with GitHub
    </button>
  );
}
