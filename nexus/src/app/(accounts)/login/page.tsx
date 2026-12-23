"use client";
// Sign in: email and password, or Google / GitHub. "Forgot password?" emails a reset link to the address typed
// above it. After signing in you go back to where you were headed (?next=), else Home.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { CircleCheck, Loader2 } from "lucide-react";
import { login, ResetPassword } from "@/app/(accounts)/login/action";
import AuthShell, { AuthField, OrLine, PasswordInput } from "../components/AuthShell";
import SignInWithGithubButton from "./components/SignInWithGithubButton";
import SignInWithGoogleButton from "./components/SignInWithGoogleButton";

const EMAIL = /^\S+@\S+\.\S+$/;
type Errors = { email?: string; password?: string; general?: string };

// Supabase's messages, said plainly
const friendly = (msg: string) =>
  /invalid login credentials/i.test(msg)
    ? "That email and password don't match. Try again, or reset your password."
    : /email not confirmed/i.test(msg)
      ? "Confirm your email first. Look for the link we sent when you signed up."
      : msg || "Something went wrong. Try again.";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [justReset, setJustReset] = useState(false); // back here after choosing a new password
  useEffect(() => setJustReset(new URLSearchParams(window.location.search).get("reset") === "done"), []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!email.trim()) next.email = "Enter your email.";
    else if (!EMAIL.test(email.trim())) next.email = "That doesn't look like an email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (next.email || next.password) return;

    setBusy(true);
    try {
      const failed = await login(new FormData(e.currentTarget));
      if (failed) {
        setErrors({ general: friendly(failed) });
        setBusy(false);
        return;
      }
      // back to where you were headed (an invite link, a project), only for paths on this site
      const to = new URLSearchParams(window.location.search).get("next") || "";
      router.push(to.startsWith("/") && !to.startsWith("//") ? to : "/home");
    } catch {
      setErrors({ general: "Something went wrong. Try again." });
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!EMAIL.test(email.trim())) return setErrors({ email: "Enter your email above, then choose Forgot password." });
    setResetting(true);
    const failed = await ResetPassword(email.trim()).catch(() => null); // on success it opens the check-your-email page
    setResetting(false);
    if (failed) setErrors({ general: friendly(failed) });
  };

  return (
    <AuthShell
      headline={
        <>
          Welcome back.
          <br />
          Your team is waiting.
        </>
      }
    >
      <h1 className="text-[32px] font-bold leading-10 tracking-tight">Sign in</h1>
      <p className="mt-2 text-sm text-white/60">
        New to Colliseam?{" "}
        <Link href="/signup" className="font-semibold text-[#8FB4FF] hover:underline">
          Create an account
        </Link>
      </p>

      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
        {justReset && !errors.general && (
          <p role="status" className="flex items-center gap-2 rounded-xl bg-[#16A34A]/15 px-4 py-3 text-sm leading-5 text-[#4ADE80]">
            <CircleCheck size={16} className="shrink-0" /> Password changed. Sign in with your new one.
          </p>
        )}
        {errors.general && (
          <p role="alert" className="rounded-xl bg-[#FF8080]/10 px-4 py-3 text-sm leading-5 text-[#FF8080]">
            {errors.general}
          </p>
        )}

        <AuthField id="email" label="Email" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => (setEmail(e.target.value), setErrors((x) => ({ ...x, email: undefined, general: undefined })))}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            placeholder="you@example.com"
            className="ds-input h-11 px-5"
          />
        </AuthField>

        <AuthField
          id="password"
          label="Password"
          error={errors.password}
          aside={
            <button type="button" onClick={forgot} disabled={resetting} className="text-sm font-medium text-[#8FB4FF] hover:underline disabled:opacity-50">
              {resetting ? "Sending…" : "Forgot password?"}
            </button>
          }
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => (setPassword(e.target.value), setErrors((x) => ({ ...x, password: undefined, general: undefined })))}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            show={show}
            onToggle={() => setShow((s) => !s)}
          />
        </AuthField>

        <button type="submit" disabled={busy} className="ds-btn ds-btn-primary mt-1 h-11 w-full">
          {busy && <Loader2 className="size-4 animate-spin" />}
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <OrLine />
      <div className="flex flex-col gap-3">
        <SignInWithGoogleButton />
        <SignInWithGithubButton />
      </div>
    </AuthShell>
  );
}
