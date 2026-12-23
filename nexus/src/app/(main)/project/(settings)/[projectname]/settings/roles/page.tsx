"use client";
// Open roles: the "Looking for" list on the project page and in Discover. Each role has a number of spots;
// accepting someone for a role takes one spot, and a role with no spots left disappears.
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Minus, Plus, Trash2, UserRoundSearch } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { SaveBar, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import { useProjectSettings, type Role } from "../Shell";

const SUGGESTED = ["UI/UX Designer", "Product Designer", "Frontend Developer", "Backend Developer", "Full-stack Developer", "Mobile Developer", "UX Researcher", "Product Manager", "Graphic Designer", "Data Scientist"];
const MAX_ROLES = 8;
const MAX_SPOTS = 9;

export default function RolesSettings() {
  const router = useRouter();
  const { project, setProject } = useProjectSettings();
  const initial = useMemo<Role[]>(() => (project.looking_for || []).filter((r) => r?.role).map((r) => ({ role: r.role, count: r.count || 1 })), [project]);
  const [roles, setRoles] = useState<Role[]>(initial);
  const [saving, setSaving] = useState(false);
  useEffect(() => setRoles(initial), [initial]);

  const clean = roles.map((r) => ({ role: r.role.trim(), count: r.count || 1 }));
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
    toast.success(clean.length ? "Open roles saved" : "No open roles: the project isn't looking for anyone now");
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
          <div className="flex flex-col gap-2">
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
                    <span className="w-14 text-center text-sm font-medium tabular-nums">
                      {r.count || 1} {(r.count || 1) === 1 ? "spot" : "spots"}
                    </span>
                    <button type="button" onClick={() => update(i, { count: Math.min(MAX_SPOTS, (r.count || 1) + 1) })} disabled={(r.count || 1) >= MAX_SPOTS} className="ds-icon-btn size-8 disabled:opacity-30" aria-label="One more spot">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button type="button" onClick={() => setRoles((rs) => rs.filter((_, j) => j !== i))} className="ds-icon-btn ds-icon-btn-md" aria-label={`Remove ${r.role || "role"}`} title="Remove">
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </div>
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
