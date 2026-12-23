"use client";
// Open roles: the "Looking for" list on the project page and in Discover. Each role has a number of spots;
// accepting someone for a role takes one spot, and a role with no spots left disappears. An opening can
// also name the team role (Settings > Roles) people get when they're accepted for it.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Minus, Plus, Trash2, UserRoundSearch } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { SaveBar, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import Select from "@/ui/ds/Select";
import { customRoles } from "@/lib/projectRoles";
import { sendProjectAlerts } from "@/lib/social";
import { useProjectSettings, type Role } from "../Shell";

const SUGGESTED = ["UI/UX Designer", "Product Designer", "Frontend Developer", "Backend Developer", "Full-stack Developer", "Mobile Developer", "UX Researcher", "Product Manager", "Graphic Designer", "Data Scientist"];
const MAX_ROLES = 8;
const MAX_SPOTS = 9;

export default function RolesSettings() {
  const router = useRouter();
  const { project, setProject, me } = useProjectSettings();
  const teamRoles = useMemo(() => customRoles(project), [project]);
  const tidy = (r: Role): Role => ({ role: r.role.trim(), count: r.count || 1, ...(r.team_role && teamRoles.some((t) => t.id === r.team_role) ? { team_role: r.team_role } : {}) });
  const initial = useMemo<Role[]>(() => (project.looking_for || []).filter((r) => r?.role).map(tidy), [project]); // eslint-disable-line react-hooks/exhaustive-deps
  const [roles, setRoles] = useState<Role[]>(initial);
  const [saving, setSaving] = useState(false);
  useEffect(() => setRoles(initial), [initial]);

  const clean = roles.map(tidy);
  const dirty = JSON.stringify(clean) !== JSON.stringify(initial);
  const names = clean.map((r) => r.role.toLowerCase());
  const errorAt = (i: number) => (!clean[i].role ? "Name the role, or remove it." : names.indexOf(names[i]) !== i ? "This role is already on the list." : "");
  const update = (i: number, p: Partial<Role>) => setRoles((rs) => rs.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const add = (role = "") => roles.length < MAX_ROLES && setRoles((rs) => [...rs, { role, count: 1 }]);
  const open = clean.reduce((n, r) => n + (r.count || 1), 0);

  const save = async () => {
    if (saving) return;
    if (clean.some((_, i) => errorAt(i))) return toast.error("Fix the roles marked in red first");
    setSaving(true);
    const { error } = await createClient().from("projects").update({ looking_for: clean } as any).eq("id", project.id);
    setSaving(false);
    if (error) return toast.error("Couldn't save. Try again.");
    setProject({ ...project, looking_for: clean });
    // roles that are new on the list alert the people watching for them
    const before = new Set(initial.map((r) => r.role.toLowerCase()));
    const added = clean.map((r) => r.role).filter((r) => !before.has(r.toLowerCase()));
    let told = 0;
    if (added.length && (project.status || "recruiting") === "recruiting" && !project.private) {
      const { data: mine } = await createClient().from("profiles").select("username, avatar_url").eq("id", me).maybeSingle();
      told = await sendProjectAlerts(project, added, { id: me, username: (mine as any)?.username || "", avatar_url: (mine as any)?.avatar_url }).catch(() => 0);
    }
    toast.success(clean.length ? `Open roles saved${told ? `. We told ${told === 1 ? "1 person who watches" : `${told} people who watch`} for ${added.length === 1 ? "that role" : "these roles"}` : ""}` : "No open roles: the project isn't looking for anyone now");
    router.refresh();
  };

  return (
    <>
      <SettingsHeader title="Open roles" description="Who you're looking for. These show as Looking for on the project page and help the right people find it in Discover." />

      <SettingsSection
        title="Looking for"
        description={clean.length ? `${clean.length} ${clean.length === 1 ? "role" : "roles"}, ${open} ${open === 1 ? "spot" : "spots"}` : "Not looking for anyone right now."}
        action={
          roles.length < MAX_ROLES && (
            <button type="button" onClick={() => add()} className="ds-btn ds-btn-tertiary ds-btn-sm">
              <Plus size={14} strokeWidth={2.25} /> Add a role
            </button>
          )
        }
      >
        {roles.length ? (
          <div className={teamRoles.length ? "flex flex-col gap-4" : "flex flex-col gap-2"}>
            {roles.map((r, i) => (
              <div key={i}>
                <div className="flex items-center gap-2">
                  <input
                    value={r.role}
                    onChange={(e) => update(i, { role: e.target.value.slice(0, 30) })}
                    placeholder="Role, like Frontend Developer"
                    aria-label="Role"
                    autoFocus={!r.role && i === roles.length - 1}
                    className="ds-input min-w-0 flex-1"
                  />
                  <div className="flex h-10 shrink-0 items-center rounded-full bg-blackLight px-1" role="group" aria-label={`Spots for ${r.role || "this role"}`}>
                    <button type="button" onClick={() => update(i, { count: Math.max(1, (r.count || 1) - 1) })} disabled={(r.count || 1) <= 1} className="ds-icon-btn size-8 disabled:opacity-30" aria-label="One spot fewer">
                      <Minus size={14} />
                    </button>
                    <span className="w-7 text-center text-sm font-medium tabular-nums sm:w-14">
                      {r.count || 1}
                      <span className="hidden sm:inline"> {(r.count || 1) === 1 ? "spot" : "spots"}</span>
                    </span>
                    <button type="button" onClick={() => update(i, { count: Math.min(MAX_SPOTS, (r.count || 1) + 1) })} disabled={(r.count || 1) >= MAX_SPOTS} className="ds-icon-btn size-8 disabled:opacity-30" aria-label="One more spot">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button type="button" onClick={() => setRoles((rs) => rs.filter((_, j) => j !== i))} className="ds-icon-btn ds-icon-btn-md" aria-label={`Remove ${r.role || "role"}`} title="Remove">
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </div>
                {teamRoles.length > 0 && (
                  <div className="mt-2 flex items-center gap-3 pl-4">
                    <span className="ds-meta shrink-0">Joins as</span>
                    <Select
                      value={r.team_role || ""}
                      onChange={(v) => update(i, { team_role: v || undefined })}
                      options={[{ value: "", label: "Member" }, ...teamRoles.map((t) => ({ value: t.id, label: t.name }))]}
                      label={`Team role for ${r.role || "this role"}`}
                      className="h-8 w-44 text-sm"
                    />
                  </div>
                )}
                {errorAt(i) && r.role !== undefined && (r.role.trim() || dirty) && <p className="mt-1 pl-4 text-[13px] text-[#FF8080]">{errorAt(i)}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-xl bg-blackLight/60 px-6 py-8 text-center">
            <UserRoundSearch size={26} className="mb-2 text-white/30" />
            <p className="text-sm font-semibold">No open roles</p>
            <p className="ds-meta mt-0.5">Add the people you need, or pick one below.</p>
          </div>
        )}

        {roles.length > 0 && (
          <p className="ds-caption mt-4">
        {teamRoles.length
          ? "People you accept for a role get its team role, and the team gets a welcome message for them in #general."
          : <>Make team roles in <Link href={`/project/${encodeURIComponent(project.name)}/settings/permissions`} className="text-[#8FB4FF] hover:underline">Roles</Link> to give people one when they join.</>}
          </p>
        )}

        {roles.length < MAX_ROLES && (
          <div className="mt-5">
            <p className="ds-overline mb-2">Common roles</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED.filter((s) => !names.includes(s.toLowerCase())).map((s) => (
                <button key={s} type="button" onClick={() => add(s)} className="ds-chip">
                  <Plus size={12} strokeWidth={2.5} /> {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </SettingsSection>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={() => setRoles(initial)} />
    </>
  );
}
