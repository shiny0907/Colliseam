"use client";
// Create an account: email and a password (the rules tick off as you type), or Google / GitHub.
// After this you confirm your email, then set up your profile.
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { signup } from "@/app/(accounts)/login/action";
import { accountExists } from "@/utils/supabase/checks/functs";
import AuthShell, { AuthField, OrLine, PasswordInput, PasswordRules, strongPassword } from "../components/AuthShell";
import SignInWithGithubButton from "../login/components/SignInWithGithubButton";
import SignInWithGoogleButton from "../login/components/SignInWithGoogleButton";

const EMAIL = /^\S+@\S+\.\S+$/;
type Errors = { email?: string; password?: string; general?: string; exists?: boolean };

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const strong = strongPassword(password);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const next: Errors = {};
    if (!email.trim()) next.email = "Enter your email.";
    else if (!EMAIL.test(email.trim())) next.email = "That doesn't look like an email address.";
    if (!password) next.password = "Choose a password.";
    else if (!strong) next.password = "Your password needs everything on the list below.";
    setErrors(next);
    if (next.email || next.password) return;

    setBusy(true);
    try {
      if (await accountExists(email.trim())) {
        setErrors({ email: "There's already an account with this email.", exists: true });
        setBusy(false);
        return;
      }
      await signup(form); // opens the check-your-email page
    } catch (err) {
      // a redirect from the server action is how success looks; anything else is a real failure
      if ((err as any)?.digest?.startsWith?.("NEXT_REDIRECT")) throw err;
      setErrors({ general: "Couldn't create your account. Try again." });
      setBusy(false);
    }
  };

  return (
    <AuthShell
      headline={
        <>
          Find the people
          <br />
          to build it with.
        </>
      }
    >
      <h1 className="text-[32px] font-bold leading-10 tracking-tight">Create your account</h1>
      <p className="mt-2 text-sm text-white/60">
        Already on Colliseam?{" "}
        <Link href="/login" className="font-semibold text-[#8FB4FF] hover:underline">
          Sign in
        </Link>
      </p>

      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
        {errors.general && (
          <p role="alert" className="rounded-xl bg-[#FF8080]/10 px-4 py-3 text-sm leading-5 text-[#FF8080]">
            {errors.general}
          </p>
        )}

        <AuthField
          id="email"
          label="Email"
          error={
            errors.email &&
            (errors.exists ? (
              <>
                {errors.email}{" "}
                <Link href="/login" className="font-semibold underline">
                  Sign in instead
                </Link>
              </>
            ) : (
              errors.email
            ))
          }
        >
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => (setEmail(e.target.value), setErrors((x) => ({ ...x, email: undefined, exists: false, general: undefined })))}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            placeholder="you@example.com"
            className="ds-input h-11 px-5"
          />
        </AuthField>

        <AuthField id="password" label="Password" error={errors.password}>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => (setPassword(e.target.value), setErrors((x) => ({ ...x, password: undefined, general: undefined })))}
            aria-invalid={!!errors.password}
            aria-describedby="password-rules"
            show={show}
            onToggle={() => setShow((s) => !s)}
          />
          <PasswordRules id="password-rules" password={password} />
        </AuthField>

        <button type="submit" disabled={busy} className="ds-btn ds-btn-primary mt-1 h-11 w-full">
          {busy && <Loader2 className="size-4 animate-spin" />}
          {busy ? "Creating your account…" : "Create account"}
        </button>
      </form>

      <OrLine />
      <div className="flex flex-col gap-3">
        <SignInWithGoogleButton />
        <SignInWithGithubButton />
      </div>

      <p className="mt-8 text-center text-xs leading-5 text-white/45">
        By creating an account you agree to the{" "}
        <Link href="/termsofservice" className="text-white/70 underline hover:text-white">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacypolicy" className="text-white/70 underline hover:text-white">
          Privacy Policy
        </Link>
        .
      </p>
    </AuthShell>
  );
}
