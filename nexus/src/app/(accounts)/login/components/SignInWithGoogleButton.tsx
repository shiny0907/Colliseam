"use client";
import Image from "next/image";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import Google from "public/icons/accounts-google.png";
import { signInWithGoogle } from "@/app/(accounts)/login/action";

export default function SignInWithGoogleButton({ className }: { className?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className={twMerge("ds-btn ds-btn-tertiary h-11 w-full", className)}
      onClick={async () => {
        setBusy(true);
        try {
          await signInWithGoogle();
        } catch (error) {
          console.error("Failed to sign in with Google:", error);
          setBusy(false);
        }
      }}
    >
      {busy ? <Loader2 className="size-5 animate-spin" /> : <Image src={Google} className="size-5" alt="" />}
      Continue with Google
    </button>
  );
}
