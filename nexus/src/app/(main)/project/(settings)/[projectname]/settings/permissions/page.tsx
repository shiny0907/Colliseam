"use client";
// Roles: Owner, Admin and Member come with every project; custom roles ("Design lead", "Recruiter") give
// members some of the admin powers. Owners and admins make and edit them here, and give them out on Members.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronDown, Lock, Plus, Trash2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { BUILT_IN, PERMS, ROLE_COLORS, customRoles, newRoleId, type CustomRole, type Perm } from "@/lib/projectRoles";
import Dialog from "@/ui/ds/Dialog";
import Switch from "@/ui/ds/Switch";
import { SaveBar, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import { useProjectSettings } from "../Shell";

const MAX_ROLES = 10;
const people = (n = 0) => (n === 1 ? "1 person" : `${n} people`);
const IDEAS: Omit<CustomRole, "id">[] = [
  { name: "Design lead", color: "#B794F6", perms: ["channels", "announcements"] },
  { name: "Tech lead", color: "#68D391", perms: ["channels", "requests"] },
  { name: "Recruiter", color: "#F6AD55", perms: ["requests", "settings"] },
  { name: "Moderator", color: "#FF8080", perms: ["channels", "members"] },
];

export default function RolesSettings() {
  const { project, setProject } = useProjectSettings();
  const saved = useMemo(() => customRoles(project), [project]);
  const [roles, setRoles] = useState<CustomRole[]>(saved);
  const [open, setOpen] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [deleting, setDeleting] = useState<CustomRole | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => setRoles(saved), [saved]);

  useEffect(() => {
    createClient()
      .from("project_members")
      .select("role, custom_role")
      .eq("project_id", project.id)
      .then(({ data }) => {
        const c: Record<string, number> = {};
        ((data as any[]) || []).forEach((m) => {
          const k = m.role === "owner" || m.role === "admin" ? m.role : m.custom_role && saved.some((r) => r.id === m.custom_role) ? m.custom_role : "member";
          c[k] = (c[k] || 0) + 1;
        });
        setCounts(c);
      });
  }, [project.id, saved]);

  const clean = roles.map((r) => ({ ...r, name: r.name.trim() }));
  const dirty = JSON.stringify(clean) !== JSON.stringify(saved);
  const names = clean.map((r) => r.name.toLowerCase());
  const errorOf = (r: CustomRole, i: number) =>
    !r.name.trim() ? "Name the role" : ["owner", "admin", "member"].includes(names[i]) ? "That name is taken by a built-in role" : names.indexOf(names[i]) !== i ? "Another role has this name" : "";
  const update = (id: string, p: Partial<CustomRole>) => setRoles((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const togglePerm = (r: CustomRole, perm: Perm) => update(r.id, { perms: r.perms.includes(perm) ? r.perms.filter((p) => p !== perm) : [...r.perms, perm] });
  const add = (idea?: Omit<CustomRole, "id">) => {
    if (roles.length >= MAX_ROLES) return toast.error(`A project can have up to ${MAX_ROLES} custom roles`);
    const r = { id: newRoleId(), name: idea?.name || "", color: idea?.color || ROLE_COLORS[roles.length % ROLE_COLORS.length], perms: idea?.perms || [] };
    setRoles((rs) => [...rs, r]);
    setOpen(r.id);
  };

  const save = async () => {
    if (saving) return;
    const bad = clean.findIndex((r, i) => errorOf(r, i));
    if (bad >= 0) {
      setOpen(clean[bad].id);
      return toast.error(errorOf(clean[bad], bad));
    }
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("projects").update({ roles: clean } as any).eq("id", project.id);
    // people whose role was deleted go back to Member
    const gone = saved.filter((r) => !clean.some((c) => c.id === r.id)).map((r) => r.id);
    if (!error && gone.length) await supabase.from("project_members").update({ custom_role: null } as any).eq("project_id", project.id).in("custom_role", gone);
    setSaving(false);
    if (error) return toast.error("Couldn't save the roles. Try again.");
    setProject({ ...project, roles: clean });
    toast.success("Roles saved");
  };

  const built = [
    { ...BUILT_IN.owner, about: "Everything, including transferring and deleting the project" },
    { ...BUILT_IN.admin, about: "Everything except transferring and deleting the project" },
    { ...BUILT_IN.member, about: "Chat, tasks, notes, files and the calendar" },
  ];

  return (
    <>
      <SettingsHeader title="Roles" description="Give people some of the admin powers without making them admins. Give someone a role on the Members page." />

      <SettingsSection title="Built in" description="Every project has these. They can't be changed.">
        <ul className="flex flex-col">
          {built.map((b) => (
            <li key={b.id} className="flex items-center gap-3 border-b border-blackLighter py-3 first:pt-0 last:border-0 last:pb-0">
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: b.color }} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{b.name}</span>
                <span className="ds-meta block">{b.about}</span>
              </span>
              <span className="ds-caption shrink-0">{people(counts[b.id])}</span>
              <Lock size={14} className="shrink-0 text-white/30" aria-label="Can't be changed" />
            </li>
          ))}
        </ul>
      </SettingsSection>

      <SettingsSection
        title="Custom roles"
        description={roles.length ? `${roles.length} of ${MAX_ROLES}` : "None yet. Start from an idea below, or make your own."}
        action={
          roles.length < MAX_ROLES && (
            <button type="button" onClick={() => add()} className="ds-btn ds-btn-tertiary ds-btn-sm">
              <Plus size={14} strokeWidth={2.25} /> Create role
            </button>
          )
        }
      >
        {!!roles.length && (
          <ul className="flex flex-col gap-2">
            {roles.map((r, i) => {
              const expanded = open === r.id;
              const err = errorOf(clean[i], i);
              return (
                <li key={r.id} className="rounded-xl bg-blackLight/60">
                  <button type="button" onClick={() => setOpen(expanded ? null : r.id)} aria-expanded={expanded} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: r.color }} />
                    <span className="min-w-0 flex-1">
                      <span className={twMerge("block truncate text-sm font-semibold", !r.name.trim() && "text-white/40")}>{r.name.trim() || "New role"}</span>
                      <span className="ds-meta block truncate">
                        {r.perms.length ? PERMS.filter((p) => r.perms.includes(p.key)).map((p) => p.label).join(" · ") : "Same as Member"}
                      </span>
                    </span>
                    <span className="ds-caption shrink-0">{people(counts[r.id])}</span>
                    <ChevronDown size={16} className={twMerge("shrink-0 text-white/40 transition-transform", expanded && "rotate-180")} />
                  </button>
                  {expanded && (
                    <div className="flex flex-col gap-4 border-t border-blackLighter px-4 pb-4 pt-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <input
                          value={r.name}
                          onChange={(e) => update(r.id, { name: e.target.value.slice(0, 24) })}
                          placeholder="Role name, like Design lead"
                          aria-label="Role name"
                          autoFocus={!r.name}
                          className="ds-input bg-black sm:flex-1"
                        />
                        <div className="flex shrink-0 items-center gap-1.5" role="radiogroup" aria-label="Color">
                          {ROLE_COLORS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              role="radio"
                              aria-checked={r.color === c}
                              aria-label={`Color ${c}`}
                              onClick={() => update(r.id, { color: c })}
                              className={twMerge("grid size-6 place-items-center rounded-full ring-offset-2 ring-offset-[#151515] transition", r.color === c ? "ring-2 ring-white/80" : "hover:scale-110")}
                              style={{ background: c }}
                            >
                              {r.color === c && <Check size={12} strokeWidth={3} className="text-black/70" />}
                            </button>
                          ))}
                        </div>
                      </div>
                      {err && r.name.trim() !== "" && <p className="-mt-2 text-[13px] text-[#FF8080]">{err}</p>}
                      <ul className="flex flex-col">
                        {PERMS.map((p) => (
                          <li key={p.key} className="flex items-center gap-4 border-b border-blackLighter py-3 first:pt-0 last:border-0 last:pb-0">
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium">{p.label}</span>
                              <span className="ds-meta block">{p.hint}</span>
                            </span>
                            <Switch checked={r.perms.includes(p.key)} onChange={() => togglePerm(r, p.key)} label={p.label} />
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center justify-between gap-3">
                        <Link href={`/project/${encodeURIComponent(project.name)}/settings/members`} className="text-sm font-medium text-[#8FB4FF] hover:underline">
                          Give this role to someone
                        </Link>
                        <button type="button" onClick={() => (counts[r.id] ? setDeleting(r) : setRoles((rs) => rs.filter((x) => x.id !== r.id)))} className="ds-btn ds-btn-danger-outline ds-btn-sm">
                          <Trash2 size={14} /> Delete role
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {roles.length < MAX_ROLES && IDEAS.some((idea) => !names.includes(idea.name.toLowerCase())) && (
          <div className={roles.length ? "mt-5" : ""}>
            <p className="ds-overline mb-2">Ideas</p>
            <div className="flex flex-wrap gap-2">
              {IDEAS.filter((idea) => !names.includes(idea.name.toLowerCase())).map((idea) => (
                <button key={idea.name} type="button" onClick={() => add(idea)} className="ds-chip">
                  <span className="size-2 rounded-full" style={{ background: idea.color }} /> {idea.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </SettingsSection>

      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.name || "this role"}?`}
        footer={
          <>
            <button type="button" onClick={() => setDeleting(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setRoles((rs) => rs.filter((x) => x.id !== deleting?.id));
                setDeleting(null);
              }}
              className="ds-btn ds-btn-danger"
            >
              Delete role
            </button>
          </>
        }
      >
        {counts[deleting?.id || ""] === 1 ? "The person who has it goes back to Member" : `The ${counts[deleting?.id || ""] || 0} people who have it go back to Member`} when you save.
      </Dialog>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={() => setRoles(saved)} />
    </>
  );
}
