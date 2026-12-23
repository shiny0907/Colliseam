"use client";
// Account settings: your username, how you sign in, your plan, GitHub, logging out and deleting the account.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AtSign, Check, Github, Loader2, Mail, Sparkles } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import Dialog from "@/ui/ds/Dialog";
import { forgetHoverCard } from "@/ui/ds/UserHoverCard";
import { Field, SettingRow, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";

const USERNAME = /^[A-Za-z0-9._]{3,20}$/;

export default function AccountSettings() {
  const router = useRouter();
  const { user } = useUser();
  const me = user?.id;
  const [username, setUsername] = useState<string | null>(null);
  const [next, setNext] = useState("");
  const [check, setCheck] = useState<"idle" | "checking" | "free" | "taken">("idle");
  const [savingName, setSavingName] = useState(false);
  const [plan, setPlan] = useState<{ tier: string; next?: string | null } | null>(null);
  const [github, setGithub] = useState<string | null | undefined>(undefined);
  const [dialog, setDialog] = useState<"email" | "password" | "delete" | null>(null);

  useEffect(() => {
    if (!me) return;
    const supabase = createClient();
    supabase
      .from("profiles")
      .select("username")
      .eq("id", me)
      .maybeSingle()
      .then(({ data }) => {
        setUsername((data as any)?.username || "");
        setNext((data as any)?.username || "");
      });
    supabase
      .from("subscriptions")
      .select("tier, status, next_billing_date")
      .eq("user_id", me)
      .maybeSingle()
      .then(({ data }) => setPlan(data && (data as any).status !== "canceled" ? { tier: (data as any).tier, next: (data as any).next_billing_date } : { tier: "free" }));
    supabase
      .from("github_installations")
      .select("github_username")
      .eq("user_id", me)
      .maybeSingle()
      .then(({ data, error }) => setGithub(error ? null : ((data as any)?.github_username ?? null)));
  }, [me]);

  // is the new username free? asked a moment after you stop typing
  const clean = next.trim();
  const changed = username !== null && clean !== username;
  const shapeError = changed && clean && !USERNAME.test(clean) ? "3 to 20 characters: letters, numbers, dots and underscores." : "";
  useEffect(() => {
    if (!changed || !clean || shapeError) return setCheck("idle");
    setCheck("checking");
    const t = setTimeout(async () => {
      // usernames are unique whatever the capitals; _ is a wildcard to ilike, so compare exactly here
      const { data } = await createClient().from("profiles").select("id, username").ilike("username", clean).limit(20);
      const taken = ((data as any[]) || []).some((r) => r.id !== me && String(r.username).toLowerCase() === clean.toLowerCase());
      setCheck(taken ? "taken" : "free");
    }, 400);
    return () => clearTimeout(t);
  }, [clean, changed, shapeError, me]);

  const saveUsername = async () => {
    if (!me || check !== "free" || savingName) return;
    setSavingName(true);
    const supabase = createClient();
    const { error } = await supabase.from("profiles").update({ username: clean, updated_at: new Date().toISOString() } as any).eq("id", me);
    if (error) {
      setSavingName(false);
      return toast.error("Couldn't change your username. Try again.");
    }
    // projects keep a copy of their owner's username
    await supabase.from("projects").update({ owner_username: clean } as any).eq("owner", me);
    forgetHoverCard(username || "");
    setUsername(clean);
    setSavingName(false);
    toast.success(`You're now @${clean}`);
    router.refresh();
  };

  const email = user?.email || "";

  return (
    <>
      <SettingsHeader title="Account" description="How you sign in and what your account includes." />

      <SettingsSection title="Username" description="Your username is in your profile link and shows next to your name everywhere.">
        <Field
          error={shapeError || (check === "taken" ? `@${clean} is taken.` : "")}
          hint={changed && check === "free" ? <span className="text-[#6EE7A0]">@{clean} is free. Your old profile link stops working once you change it.</span> : username ? `colliseam.com/profile/${clean || username}` : undefined}
        >
          <div className="flex gap-2">
            <span className="ds-search min-w-0 flex-1">
              <AtSign size={16} strokeWidth={1.75} className="shrink-0" />
              <input
                value={next}
                onChange={(e) => setNext(e.target.value.replace(/\s/g, "").slice(0, 20))}
                onKeyDown={(e) => e.key === "Enter" && saveUsername()}
                placeholder={username || "username"}
                aria-label="Username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                disabled={username === null}
              />
              {check === "checking" && <Loader2 size={16} className="shrink-0 animate-spin" />}
              {check === "free" && <Check size={16} strokeWidth={2.5} className="shrink-0 text-[#6EE7A0]" />}
            </span>
            <button type="button" onClick={saveUsername} disabled={check !== "free" || savingName} className="ds-btn ds-btn-primary">
              {savingName ? "Saving..." : "Change"}
            </button>
          </div>
        </Field>
      </SettingsSection>

      <SettingsSection title="Signing in">
        <SettingRow title="Email" description={email || "Not set"}>
          <button type="button" onClick={() => setDialog("email")} className="ds-btn ds-btn-tertiary ds-btn-sm">
            Change
          </button>
        </SettingRow>
        <SettingRow title="Password" description="Use at least 8 characters you don't use anywhere else.">
          <button type="button" onClick={() => setDialog("password")} className="ds-btn ds-btn-tertiary ds-btn-sm">
            Change
          </button>
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Plan">
        {plan === null ? (
          <div className="h-12 animate-pulse rounded-xl bg-blackLight" />
        ) : plan.tier === "free" ? (
          <SettingRow title="Free" description="Everything you need to find people and build together. Pro adds private repositories in Compatibility." />
        ) : (
          <SettingRow
            title={
              <span className="inline-flex items-center gap-2">
                <Sparkles size={16} className="text-[#8FB4FF]" /> Colliseam Pro
                <span className="ds-chip h-5 bg-primary/15 px-2 text-[11px] text-[#8FB4FF]">Active</span>
              </span>
            }
            description={`Private repositories are included in Compatibility.${plan.next ? ` Renews in ${formatDistanceToNowStrict(new Date(plan.next))}.` : ""}`}
          />
        )}
      </SettingsSection>

      <SettingsSection title="Connected accounts">
        <SettingRow
          title={
            <span className="inline-flex items-center gap-2">
              <Github size={16} /> GitHub
            </span>
          }
          description={github === undefined ? "Checking..." : github ? `Connected as ${github}` : "Connect it to bring your repositories into Colliseam and see how well you fit projects."}
        >
          {github !== undefined && (
            <Link href="/projects/discover/repositories" className="ds-btn ds-btn-tertiary ds-btn-sm">
              {github ? "Manage" : "Connect"}
            </Link>
          )}
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Danger zone" danger>
        <SettingRow title="Log out" description="Log out of Colliseam on this device.">
          <form action="/auth/signout" method="post">
            <button type="submit" className="ds-btn ds-btn-tertiary ds-btn-sm">
              Log out
            </button>
          </form>
        </SettingRow>
        <SettingRow title="Delete account" description="Removes your profile, posts and replies. Projects you own need a new owner first.">
          <button type="button" onClick={() => setDialog("delete")} className="ds-btn ds-btn-danger-outline ds-btn-sm">
            Delete
          </button>
        </SettingRow>
      </SettingsSection>

      <EmailDialog open={dialog === "email"} onClose={() => setDialog(null)} current={email} />
      <PasswordDialog open={dialog === "password"} onClose={() => setDialog(null)} />
      <DeleteDialog open={dialog === "delete"} onClose={() => setDialog(null)} me={me} username={username || ""} />
    </>
  );
}

function EmailDialog({ open, onClose, current }: { open: boolean; onClose: () => void; current: string }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) setValue("");
  }, [open]);
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.trim().toLowerCase() !== current.toLowerCase();
  const submit = async () => {
    if (!ok || busy) return;
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ email: value.trim() });
    setBusy(false);
    if (error) return toast.error(error.message || "Couldn't change your email");
    onClose();
    toast.success(`We sent a link to ${value.trim()}`, { description: "Your email changes once you open it." });
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Change email"
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={!ok || busy} className="ds-btn ds-btn-primary">
            {busy ? "Sending..." : "Send link"}
          </button>
        </>
      }
    >
      <p className="ds-meta">We&apos;ll send a link to the new address. Until you open it, you keep signing in with {current || "your current email"}.</p>
      <label className="mt-4 block pb-2">
        <span className="mb-2 block text-sm font-semibold text-white">New email</span>
        <span className="ds-search">
          <Mail size={16} strokeWidth={1.75} />
          <input type="email" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="you@example.com" autoComplete="email" />
        </span>
      </label>
    </Dialog>
  );
}

function PasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) (setPw(""), setAgain(""));
  }, [open]);
  const tooShort = pw.length > 0 && pw.length < 8;
  const mismatch = again.length > 0 && again !== pw;
  const ok = pw.length >= 8 && again === pw;
  const submit = async () => {
    if (!ok || busy) return;
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return toast.error(error.message || "Couldn't change your password");
    onClose();
    toast.success("Password changed");
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Change password"
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={!ok || busy} className="ds-btn ds-btn-primary">
            {busy ? "Saving..." : "Change password"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        <Field label="New password" error={tooShort ? "Use at least 8 characters." : ""}>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="ds-input" autoComplete="new-password" />
        </Field>
        <Field label="Type it again" error={mismatch ? "These don't match." : ""}>
          <input type="password" value={again} onChange={(e) => setAgain(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} className="ds-input" autoComplete="new-password" />
        </Field>
      </div>
    </Dialog>
  );
}

function DeleteDialog({ open, onClose, me, username }: { open: boolean; onClose: () => void; me?: string; username: string }) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [owns, setOwns] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open || !me) return;
    setTyped("");
    createClient()
      .from("projects")
      .select("name")
      .eq("owner", me)
      .then(({ data }) => setOwns(((data as any[]) || []).map((p) => p.name)));
  }, [open, me]);
  const blocked = !!owns?.length;
  const submit = async () => {
    if (!me || blocked || typed.trim() !== username || busy) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("profiles").delete().eq("id", me);
    if (error) {
      setBusy(false);
      return toast.error("Couldn't delete your account. Try again.");
    }
    await supabase.auth.signOut();
    toast("Your account was deleted");
    router.push("/");
    router.refresh();
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Delete your account?"
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary">
            {blocked ? "Close" : "Cancel"}
          </button>
          {blocked ? (
            <Link href={`/project/${encodeURIComponent(owns![0])}/settings/danger`} onClick={onClose} className="ds-btn ds-btn-primary">
              {owns!.length === 1 ? `${owns![0]} settings` : "Project settings"}
            </Link>
          ) : (
            <button type="button" onClick={submit} disabled={owns === null || typed.trim() !== username || busy} className="ds-btn ds-btn-danger">
              {busy ? "Deleting..." : "Delete account"}
            </button>
          )}
        </>
      }
    >
      {blocked ? (
        <p className="ds-meta">
          You own {owns!.length === 1 ? owns![0] : `${owns!.length} projects (${owns!.join(", ")})`}. Give {owns!.length === 1 ? "it" : "each one"} a new owner in its project settings, or delete it, and then come back.
        </p>
      ) : (
        <>
          <p className="ds-meta">Your profile, posts, replies and messages are removed and you leave every project. This can&apos;t be undone.</p>
          <label className="mt-4 block pb-2">
            <span className="mb-2 block text-sm font-semibold text-white">Type {username} to confirm</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder={username} className="ds-input" autoCapitalize="none" />
          </label>
        </>
      )}
    </Dialog>
  );
}
