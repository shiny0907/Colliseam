"use client";
// Which notifications you get. Turned-off kinds never show in the bell or its count.
import { NOTIFY } from "@/lib/prefs";
import Switch from "@/ui/ds/Switch";
import { SettingRow, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import { usePrefsPage } from "../usePrefsPage";

const GROUPS: { title: string; keys: string[] }[] = [
  { title: "People", keys: ["messages", "mentions", "likes", "follows"] },
  { title: "Projects", keys: ["invites", "requests", "projects", "tasks"] },
];

export default function NotificationSettings() {
  const { prefs, change } = usePrefsPage();
  const all = prefs ? NOTIFY.every((n) => prefs.notify[n.key]) : true;
  const none = prefs ? NOTIFY.every((n) => !prefs.notify[n.key]) : false;

  return (
    <>
      <SettingsHeader
        title="Notifications"
        description="Choose what shows up in your notifications. Changes save as you go."
        action={
          prefs && (
            <button type="button" onClick={() => change({ notify: Object.fromEntries(NOTIFY.map((n) => [n.key, !all])) as any })} className="ds-btn ds-btn-tertiary ds-btn-sm">
              {all ? "Turn all off" : "Turn all on"}
            </button>
          )
        }
      />
      {!prefs ? (
        [0, 1].map((i) => <div key={i} className="ds-card mb-4 h-64 animate-pulse" />)
      ) : (
        <>
          {none && (
            <p className="mb-4 rounded-xl bg-[#F5A524]/10 px-4 py-3 text-sm text-[#F5C26B]">Everything is off, so you won&apos;t hear about anything. Your status can also be set to Do not disturb from your account menu.</p>
          )}
          {GROUPS.map((g) => (
            <SettingsSection key={g.title} title={g.title}>
              {NOTIFY.filter((n) => g.keys.includes(n.key)).map((n) => (
                <SettingRow key={n.key} title={n.label} description={n.description}>
                  <Switch checked={prefs.notify[n.key]} onChange={(v) => change({ notify: { [n.key]: v } as any })} label={n.label} />
                </SettingRow>
              ))}
            </SettingsSection>
          ))}
        </>
      )}
    </>
  );
}
