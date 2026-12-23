"use client";
// Danger zone (owner only): hand the project to someone else on the team, or delete it.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import Dialog from "@/ui/ds/Dialog";
import Select from "@/ui/ds/Select";
import { SettingRow, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import { useProjectSettings } from "../Shell";

type Person = { id: string; username: string; full_name: string | null; role: string };
const nameOf = (p: Person) => p.full_name || p.username;

export default function DangerSettings() {
  const router = useRouter();
  const { project, role, me } = useProjectSettings();
  const [team, setTeam] = useState<Person[]>([]);
  const [to, setTo] = useState("");
  const [dialog, setDialog] = useState<"transfer" | "delete" | null>(null);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("project_members")
      .select("user_id, role")
      .eq("project_id", project.id)
      .then(async ({ data: rows }) => {
        const others = ((rows as any[]) || []).filter((r) => r.user_id !== me);
        if (!others.length) return setTeam([]);
        const { data: people } = await supabase.from("profiles").select("id, username, full_name").in("id", others.map((r) => r.user_id));
        const roleOf = new Map(others.map((r) => [r.user_id, r.role]));
        const list = ((people as any[]) || []).map((p) => ({ ...p, role: roleOf.get(p.id) || "member" }) as Person);
        list.sort((a, b) => (a.role === "admin" ? 0 : 1) - (b.role === "admin" ? 0 : 1) || nameOf(a).localeCompare(nameOf(b)));
        setTeam(list);
        setTo((t) => t || list[0]?.id || "");
      });
  }, [project.id, me]);

  if (role.id !== "owner")
    return <SettingsHeader title="Danger zone" description={`Only the owner of ${project.name} can transfer or delete it.`} />;

  const target = team.find((p) => p.id === to);
  const ok = typed.trim() === project.name;
  const open = (d: "transfer" | "delete") => (setTyped(""), setDialog(d));

  const transfer = async () => {
    if (!target || !ok || busy) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.from("projects").update({ owner: target.id, owner_username: target.username } as any).eq("id", project.id);
    if (!error) {
      await supabase.from("project_members").update({ role: "owner", custom_role: null } as any).eq("project_id", project.id).eq("user_id", target.id);
      await supabase.from("project_members").update({ role: "admin", custom_role: null } as any).eq("project_id", project.id).eq("user_id", me);
    }
    setBusy(false);
    if (error) return toast.error("Couldn't transfer the project");
    setDialog(null);
    toast.success(`${nameOf(target)} owns ${project.name} now. You're an admin.`);
    router.push(`/project/${encodeURIComponent(project.name)}`);
    router.refresh();
  };

  const remove = async () => {
    if (!ok || busy) return;
    setBusy(true);
    const { error } = await createClient().from("projects").delete().eq("id", project.id);
    setBusy(false);
    if (error) return toast.error("Couldn't delete the project");
    setDialog(null);
    toast(`Deleted ${project.name}`);
    router.push("/home");
    router.refresh();
  };

  return (
    <>
      <SettingsHeader title="Danger zone" description="These change who runs the project, or end it. Both ask you to type the project's name first." />

      <SettingsSection danger>
        <SettingRow
          title="Transfer ownership"
          description={team.length ? "Hand the project to someone on the team. You stay on as an admin." : "Only someone on the team can own the project. Invite people first."}
        >
          <button type="button" onClick={() => open("transfer")} disabled={!team.length} className="ds-btn ds-btn-danger-outline ds-btn-sm shrink-0 disabled:opacity-40">
            Transfer
          </button>
        </SettingRow>
        <SettingRow title="Delete project" description="Every channel, task, note and file goes with it, for the whole team. This can't be undone.">
          <button type="button" onClick={() => open("delete")} className="ds-btn ds-btn-danger ds-btn-sm shrink-0">
            Delete project
          </button>
        </SettingRow>
      </SettingsSection>

      <Dialog
        open={!!dialog}
        onClose={() => setDialog(null)}
        title={dialog === "transfer" ? `Transfer ${project.name}` : `Delete ${project.name}?`}
        footer={
          <>
            <button type="button" onClick={() => setDialog(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={dialog === "transfer" ? transfer : remove} disabled={!ok || busy} className="ds-btn ds-btn-danger disabled:opacity-40">
              {dialog === "transfer" ? (busy ? "Transferring…" : "Transfer ownership") : busy ? "Deleting…" : "Delete project"}
            </button>
          </>
        }
      >
        {dialog === "transfer" && (
          <div className="mb-4">
            <span className="mb-2 block text-sm font-semibold text-white">New owner</span>
            <Select value={to} onChange={setTo} label="New owner" options={team.map((p) => ({ value: p.id, label: `${nameOf(p)}${p.role === "admin" ? " (admin)" : ""}` }))} />
          </div>
        )}
        <p className="ds-meta">
          {dialog === "transfer"
            ? `${target ? nameOf(target) : "They"} can change every setting, transfer it again or delete it. You stay on as an admin, and only they can make you owner again.`
            : "Every channel, task, note and file goes with it, for the whole team. This can't be undone."}
        </p>
        <label className="mt-4 block pb-2">
          <span className="mb-2 block text-sm font-semibold text-white">Type {project.name} to confirm</span>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ok && (dialog === "transfer" ? transfer() : remove())}
            placeholder={project.name}
            aria-label="Project name"
            className="ds-input"
          />
        </label>
      </Dialog>
    </>
  );
}
