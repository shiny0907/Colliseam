// Where sign-up, sign-in with Google or GitHub, and password resets land when something fails on our side.
import Link from "next/link";
import { CircleAlert } from "lucide-react";
import AuthShell from "@/app/(accounts)/components/AuthShell";

export const metadata = { title: "Colliseam | Something went wrong" };

export default function ErrorPage() {
  return (
    <AuthShell headline={<>Hang on,<br />let&apos;s try that again.</>}>
      <span className="grid size-14 place-items-center rounded-2xl bg-[#FF8080]/10 text-[#FF8080]">
        <CircleAlert size={28} strokeWidth={1.75} />
      </span>
      <h1 className="mt-6 text-[32px] font-bold leading-10 tracking-tight">Something went wrong</h1>
      <p className="mt-3 text-[15px] leading-6 text-white/70">That didn&apos;t go through. It&apos;s usually a hiccup on our side, so trying again often works.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/login" className="ds-btn ds-btn-primary h-11 flex-1">
          Sign in
        </Link>
        <Link href="/signup" className="ds-btn ds-btn-tertiary h-11 flex-1">
          Create an account
        </Link>
      </div>
    </AuthShell>
  );
}
