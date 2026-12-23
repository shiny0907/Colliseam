"use client";
// Who can reach you: new messages, project invites, and whether you show up in Explore > People.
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
