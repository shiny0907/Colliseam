"use client";
// "Check your email": after signing up (confirm your address) or asking for a password reset (?for=reset).
import Link from "next/link";
import { use } from "react";
import { ExternalLink, MailCheck } from "lucide-react";
import AuthShell from "@/app/(accounts)/components/AuthShell";

// the big mail services, so the button can open the right inbox
const INBOXES: Record<string, [string, string]> = {
  "gmail.com": ["Gmail", "https://mail.google.com"],
  "googlemail.com": ["Gmail", "https://mail.google.com"],
  "outlook.com": ["Outlook", "https://outlook.live.com"],
  "hotmail.com": ["Outlook", "https://outlook.live.com"],
  "live.com": ["Outlook", "https://outlook.live.com"],
  "yahoo.com": ["Yahoo Mail", "https://mail.yahoo.com"],
  "icloud.com": ["iCloud Mail", "https://www.icloud.com/mail"],
  "proton.me": ["Proton Mail", "https://mail.proton.me"],
  "protonmail.com": ["Proton Mail", "https://mail.proton.me"],
};

export default function EmailConfirmation(props: { searchParams: Promise<Record<string, string>> }) {
  const params = use(props.searchParams);
  const email = params?.message || "";
  const reset = params?.for === "reset";
  const inbox = INBOXES[email.split("@")[1]?.toLowerCase() || ""];

  return (
    <AuthShell back={reset ? "/login" : "/signup"} headline={reset ? <>Back in<br />a minute.</> : <>One step<br />to go.</>}>
      <span className="grid size-14 place-items-center rounded-2xl bg-primary/15 text-[#8FB4FF]">
        <MailCheck size={28} strokeWidth={1.75} />
      </span>
      <h1 className="mt-6 text-[32px] font-bold leading-10 tracking-tight">Check your email</h1>
      <p className="mt-3 text-[15px] leading-6 text-white/70">
        We sent a link to {email ? <span className="font-semibold text-white">{email}</span> : "your email"}.{" "}
        {reset ? "Open it to choose a new password." : "Open it to confirm your account, then set up your profile."}
      </p>

      {inbox && (
        <a href={inbox[1]} target="_blank" rel="noopener noreferrer" className="ds-btn ds-btn-primary mt-8 h-11 w-full">
          Open {inbox[0]} <ExternalLink size={15} strokeWidth={2} />
        </a>
      )}

      <p className="mt-8 text-sm leading-6 text-white/50">
        Nothing there? Check spam or promotions. Wrong address?{" "}
        <Link href={reset ? "/login" : "/signup"} className="font-semibold text-[#8FB4FF] hover:underline">
          {reset ? "Try again" : "Sign up again"}
        </Link>
      </p>
    </AuthShell>
  );
}
