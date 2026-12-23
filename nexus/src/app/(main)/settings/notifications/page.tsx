"use client";
// Which notifications you get. Turned-off kinds never show in the bell or its count. Project alerts: roles you
// watch, so you hear when a project starts looking for one.
import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { countValues } from "@/app/(main)/projects/discover/components/ChipRow";
import { NOTIFY } from "@/lib/prefs";
import Switch from "@/ui/ds/Switch";
import { SettingRow, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import { usePrefsPage } from "../usePrefsPage";

const GROUPS: { title: string; keys: string[] }[] = [
  { title: "People", keys: ["messages", "mentions", "likes", "follows", "vouches"] },
  { title: "Projects", keys: ["invites", "requests", "projects", "tasks", "alerts"] },
];
const MAX_ALERTS = 10;

export default function NotificationSettings() {
  const { prefs, change } = usePrefsPage();
  const all = prefs ? NOTIFY.every((n) => prefs.notify[n.key]) : true;
  const none = prefs ? NOTIFY.every((n) => !prefs.notify[n.key]) : false;
  const [draft, setDraft] = useState("");
  const [wanted, setWanted] = useState<string[]>([]); // roles projects are looking for now, most asked first
  useEffect(() => {
    createClient()
      .from("projects")
      .select("looking_for, status, private")
      .limit(500)
      .then(({ data }) => {
        const open = ((data as any[]) || []).filter((p) => !p.private && (p.status || "recruiting") === "recruiting");
        setWanted(countValues(open.flatMap((p) => ((p.looking_for as { role?: string }[]) || []).map((r) => r?.role?.trim() || "").filter(Boolean))));
      });
  }, []);
  const watching = prefs?.alerts || [];
  const has = (r: string) => watching.some((w) => w.toLowerCase() === r.toLowerCase());
  const watch = (r: string) => {
    const role = r.trim().slice(0, 30);
    if (!role || has(role) || watching.length >= MAX_ALERTS) return;
    change({ alerts: [...watching, role] });
    setDraft("");
  };
  const unwatch = (r: string) => change({ alerts: watching.filter((w) => w !== r) });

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

          <SettingsSection title="Project alerts" description="Hear about it when a project starts looking for one of these roles. Handy while you look for your next team.">
            {watching.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {watching.map((w) => (
                  <span key={w} className="ds-chip ds-chip-active pr-1.5">
                    {w}
                    <button type="button" onClick={() => unwatch(w)} className="grid size-5 place-items-center rounded-full hover:bg-white/20" aria-label={`Stop watching ${w}`}>
                      <X size={12} strokeWidth={2.5} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {watching.length < MAX_ALERTS ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  watch(draft);
                }}
                className="flex gap-2"
              >
                <input value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 30))} placeholder="A role, like UX Researcher" aria-label="Role to watch" className="ds-input min-w-0 flex-1" />
                <button type="submit" disabled={!draft.trim() || has(draft.trim())} className="ds-btn ds-btn-secondary shrink-0">
                  Watch
                </button>
              </form>
            ) : (
              <p className="ds-caption">You&apos;re watching {MAX_ALERTS} roles, the most there can be. Remove one to add another.</p>
            )}
            {watching.length < MAX_ALERTS && wanted.some((w) => !has(w)) && (
              <div className="mt-5">
                <p className="ds-overline mb-2">Projects are looking for</p>
                <div className="flex flex-wrap gap-2">
                  {wanted
                    .filter((w) => !has(w))
                    .slice(0, 10)
                    .map((w) => (
                      <button key={w} type="button" onClick={() => watch(w)} className="ds-chip">
                        <Plus size={12} strokeWidth={2.5} /> {w}
                      </button>
                    ))}
                </div>
              </div>
            )}
            {watching.length > 0 && !prefs.notify.alerts && <p className="ds-caption mt-4 text-[#F5C26B]">Project alerts are turned off above, so these won&apos;t reach you.</p>}
          </SettingsSection>
        </>
      )}
    </>
  );
}
