"use client";
// Choose a new password, from the link in the reset email (?code=). Afterwards you sign in with it.
import Link from "next/link";
import { use, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { sendResetPassword } from "@/app/(accounts)/login/action";
import AuthShell, { AuthField, PasswordInput, PasswordRules, strongPassword } from "../components/AuthShell";

type Errors = { first?: string; second?: string };

export default function ResetPage(props: { searchParams: Promise<Record<string, string>> }) {
  const params = use(props.searchParams);
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!first) next.first = "Choose a new password.";
    else if (!strongPassword(first)) next.first = "Your password needs everything on the list below.";
    if (first && !second) next.second = "Type it again to make sure.";
    else if (second && second !== first) next.second = "The two passwords don't match.";
    setErrors(next);
    if (next.first || next.second) return;
    setBusy(true);
    try {
      await sendResetPassword(new FormData(e.currentTarget), params); // goes to sign in when it's done
    } catch (err) {
      if ((err as any)?.digest?.startsWith?.("NEXT_REDIRECT")) throw err;
      setBusy(false);
    }
  };

  return (
    <AuthShell back="/login" headline={<>New password,<br />same team.</>}>
      <h1 className="text-[32px] font-bold leading-10 tracking-tight">Choose a new password</h1>
      <p className="mt-2 text-sm text-white/60">You&apos;ll use it to sign in from now on.</p>

      {params?.message && (
        <p role="alert" className="mt-6 rounded-xl bg-[#FF8080]/10 px-4 py-3 text-sm leading-5 text-[#FF8080]">
          {/expired/i.test(params.message) ? "That reset link has expired. " : `${params.message} `}
          <Link href="/login" className="font-semibold underline">
            Send a new one
          </Link>
        </p>
      )}

      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
        <AuthField id="reset-password1" label="New password" error={errors.first}>
          <PasswordInput
            id="reset-password1"
            name="reset-password1"
            autoComplete="new-password"
            value={first}
            onChange={(e) => (setFirst(e.target.value), setErrors((x) => ({ ...x, first: undefined })))}
            aria-invalid={!!errors.first}
            aria-describedby="reset-rules"
            show={show}
            onToggle={() => setShow((s) => !s)}
          />
          <PasswordRules id="reset-rules" password={first} />
        </AuthField>

        <AuthField id="reset-password2" label="Type it again" error={errors.second}>
          <PasswordInput
            id="reset-password2"
            name="reset-password2"
            autoComplete="new-password"
            value={second}
            onChange={(e) => (setSecond(e.target.value), setErrors((x) => ({ ...x, second: undefined })))}
            aria-invalid={!!errors.second}
            aria-describedby={errors.second ? "reset-password2-error" : undefined}
            show={show}
            onToggle={() => setShow((s) => !s)}
          />
        </AuthField>

        <button type="submit" disabled={busy} className="ds-btn ds-btn-primary mt-1 h-11 w-full">
          {busy && <Loader2 className="size-4 animate-spin" />}
          {busy ? "Saving…" : "Save new password"}
        </button>
      </form>
    </AuthShell>
  );
}
