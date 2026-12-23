"use client";
// Who can reach you: new messages, project invites, whether you show up in Explore > People, and who you blocked.
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { setBlocked } from "@/lib/social";
import { BLOCKS_EVENT } from "@/lib/useBlocked";
import { Avatar, avatarUrl } from "@/ui/ds";
import type { Audience } from "@/lib/prefs";
import Switch from "@/ui/ds/Switch";
import { SettingRow, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import { usePrefsPage } from "../usePrefsPage";

const AUDIENCE: { value: Audience; label: string }[] = [
  { value: "everyone", label: "Everyone" },
  { value: "following", label: "People you follow" },
  { value: "nobody", label: "No one" },
];

export default function PrivacySettings() {
  const { prefs, change } = usePrefsPage();

  return (
    <>
      <SettingsHeader title="Privacy" description="Decide who can reach you. Changes save as you go." />
      {!prefs ? (
        [0, 1, 2].map((i) => <div key={i} className="ds-card mb-4 h-44 animate-pulse" />)
      ) : (
        <>
          <SettingsSection title="Who can message you" description="People you already have a chat with can always keep talking to you.">
            <Choices name="messages" value={prefs.messages} onChange={(v) => change({ messages: v })} />
          </SettingsSection>

          <SettingsSection title="Who can invite you to projects" description="Owners still see your profile; the Invite button tells them you aren't taking invites.">
            <Choices name="invites" value={prefs.invites} onChange={(v) => change({ invites: v })} />
          </SettingsSection>

          <BlockedPeople />

          <SettingsSection title="Finding you">
            <SettingRow title="Show me in Explore > People" description="When this is off, people can still open your profile from your posts and projects.">
              <Switch checked={prefs.discoverable} onChange={(v) => change({ discoverable: v })} label="Show me in Explore > People" />
            </SettingRow>
          </SettingsSection>
        </>
      )}
    </>
  );
}

type Person = { id: string; username: string; full_name: string | null; avatar_url: string | null };

// people you blocked, newest first, each with Unblock
function BlockedPeople() {
  const me = useUser((s) => s.user?.id);
  const [people, setPeople] = useState<Person[] | null>(null);
  useEffect(() => {
    if (!me) return;
    const supabase = createClient();
    supabase
      .from("user_blocks")
      .select("blocked_id, created_at")
      .eq("blocker_id", me)
      .then(async ({ data }) => {
        const rows = ((data as any[]) || []).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
        if (!rows.length) return setPeople([]);
        const { data: who } = await supabase.from("profiles").select("id, username, full_name, avatar_url").in("id", rows.map((r) => r.blocked_id));
        const byId = new Map(((who as any[]) || []).map((p) => [p.id, p as Person]));
        setPeople(rows.map((r) => byId.get(r.blocked_id)).filter(Boolean) as Person[]);
      });
  }, [me]);

  const unblock = async (p: Person) => {
    if (!me) return;
    const { error } = await setBlocked(me, p.id, false);
    if (error) return toast.error("Couldn't unblock. Try again.");
    setPeople((list) => (list || []).filter((x) => x.id !== p.id));
    window.dispatchEvent(new Event(BLOCKS_EVENT));
    toast.success(`You unblocked ${(p.full_name || p.username).split(" ")[0]}`);
  };

  return (
    <SettingsSection title="Blocked people" description="You and they can't see each other's posts or message, mention or invite each other. Block someone from the … menu on their profile.">
      {people === null ? (
        <div className="h-14 animate-pulse rounded-xl bg-blackLight" />
      ) : people.length ? (
        <ul className="-mx-2 flex flex-col">
          {people.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-xl px-2 py-2">
              <Avatar src={avatarUrl(p.avatar_url)} alt="" size="md" />
              <Link href={`/profile/${p.username}`} className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-white hover:underline">{p.full_name || p.username}</span>
                <span className="block truncate text-xs text-white/50">@{p.username}</span>
              </Link>
              <button type="button" onClick={() => unblock(p)} className="ds-btn ds-btn-tertiary ds-btn-sm shrink-0">
                Unblock
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-white/50">You haven&apos;t blocked anyone.</p>
      )}
    </SettingsSection>
  );
}

function Choices({ name, value, onChange }: { name: string; value: Audience; onChange: (v: Audience) => void }) {
  return (
    <div role="radiogroup" className="-mx-2 flex flex-col">
      {AUDIENCE.map((a) => (
        <label key={a.value} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-blackLight">
          <input type="radio" name={name} checked={value === a.value} onChange={() => onChange(a.value)} className="ds-radio" />
          {a.label}
        </label>
      ))}
    </div>
  );
}
