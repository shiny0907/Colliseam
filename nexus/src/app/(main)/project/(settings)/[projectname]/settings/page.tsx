"use client";
// General: how the project looks in Discover and on its page. Saved together with one button.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Search, X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { storageUrl } from "@/ui/ds";
import Switch from "@/ui/ds/Switch";
import Select from "@/ui/ds/Select";
import { HOURS } from "@/lib/hours";
import { Field, SaveBar, SettingRow, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import availableTags from "@/utils/data/availableTags.json";
import { useProjectSettings } from "./Shell";

type Status = "recruiting" | "full" | "finished";
type Form = { description: string; tags: string[]; listed: boolean; status: Status; hours: string };
const STATUSES: { value: Status; label: string; about: string }[] = [
  { value: "recruiting", label: "Recruiting", about: "Shows in Discover and takes requests to join." },
  { value: "full", label: "Team is full", about: "Marked Full and left out of Discover unless people ask to see full teams. Nobody can ask to join." },
  { value: "finished", label: "Finished", about: "The work is done. It moves out of Discover, and the team is asked to vouch for each other." },
];
const MIN_TAGS = 3;
const MAX_TAGS = 10;

export default function GeneralSettings() {
  const router = useRouter();
  const { project, setProject } = useProjectSettings();
  const initial = useMemo<Form>(() => ({ description: project.description || "", tags: project.tags || [], listed: !project.private, status: (project.status || "recruiting") as Status, hours: project.hours_needed || "" }), [project]);
  const [form, setForm] = useState<Form>(initial);
  const [files, setFiles] = useState<{ avatar?: File; cover?: File }>({});
  const [find, setFind] = useState("");
  const [saving, setSaving] = useState(false);
  const [broken, setBroken] = useState({ avatar: false, cover: false });
  const avatarInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  useEffect(() => setForm(initial), [initial]);

  const preview = useMemo(() => ({ avatar: files.avatar ? URL.createObjectURL(files.avatar) : null, cover: files.cover ? URL.createObjectURL(files.cover) : null }), [files]);
  useEffect(() => () => Object.values(preview).forEach((u) => u && URL.revokeObjectURL(u)), [preview]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const dirty = JSON.stringify(form) !== JSON.stringify(initial) || !!files.avatar || !!files.cover;
  const tagError = form.tags.length < MIN_TAGS ? `Pick at least ${MIN_TAGS} topics so the right people find it.` : "";
  const descError = form.description.trim().length < 20 ? "Say a little more: at least 20 characters." : "";

  const all: string[] = (availableTags as any).tags || [];
  const shown = (find ? all.filter((t) => t.toLowerCase().includes(find.toLowerCase())) : all).filter((t) => !form.tags.includes(t)).slice(0, 30);
  const toggleTag = (t: string) => set("tags", form.tags.includes(t) ? form.tags.filter((x) => x !== t) : form.tags.length < MAX_TAGS ? [...form.tags, t] : form.tags);

  const pick = (kind: "avatar" | "cover", file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Pick a picture file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Pictures can be up to 5 MB");
    setFiles((f) => ({ ...f, [kind]: file }));
  };
  const upload = async (kind: string, file: File) => {
    const ext = (file.name.split(".").pop() || "png").toLowerCase();
    const name = `${kind}-${Date.now()}.${ext}`;
    const { error } = await createClient().storage.from("projects").upload(`${project.name}/${name}`, file, { upsert: true });
    if (error) throw error;
    return name;
  };

  const save = async () => {
    if (saving) return;
    if (tagError || descError) return toast.error("Fix the fields marked in red first");
    setSaving(true);
    try {
      const patch: Record<string, any> = { description: form.description.trim(), tags: form.tags, private: !form.listed, status: form.status, hours_needed: form.hours || null };
      if (files.avatar) patch.avatar_url = await upload("avatar", files.avatar);
      if (files.cover) patch.thumbnail_url = await upload("cover", files.cover);
      const { error } = await createClient().from("projects").update(patch as any).eq("id", project.id);
      if (error) throw error;
      setProject({ ...project, ...patch });
      setFiles({});
      setBroken({ avatar: false, cover: false });
      toast.success("Saved");
      router.refresh();
    } catch {
      toast.error("Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const avatar = preview.avatar || (!broken.avatar && project.avatar_url ? storageUrl("projects", `${project.name}/${project.avatar_url}`) : "");
  const cover = preview.cover || (!broken.cover && project.thumbnail_url ? storageUrl("projects", `${project.name}/${project.thumbnail_url}`) : "");

  return (
    <>
      <SettingsHeader title="General" description={`How ${project.name} shows up in Discover and on its page.`} />

      <SettingsSection title="Pictures" description="The icon sits next to the name everywhere. The cover is the wide picture at the top of the project page.">
        <div className="relative">
          <button type="button" onClick={() => coverInput.current?.click()} className="group relative block h-28 w-full overflow-hidden rounded-xl bg-gradient-to-br from-primary/40 via-[#8FB4FF]/10 to-blackLight sm:h-36" aria-label="Change cover picture">
            {cover && <img src={cover} alt="" onError={() => setBroken((b) => ({ ...b, cover: true }))} className="size-full object-cover" />}
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors group-hover:bg-black/80">
              <Camera size={14} strokeWidth={2} /> Change cover
            </span>
          </button>
          <button type="button" onClick={() => avatarInput.current?.click()} className="group absolute -bottom-9 left-4 size-20 overflow-hidden rounded-2xl border-4 border-[#151515] bg-blackLight" aria-label="Change icon">
            {avatar ? (
              <img src={avatar} alt="" onError={() => setBroken((b) => ({ ...b, avatar: true }))} className="size-full object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-2xl font-bold">{project.name[0]?.toUpperCase()}</span>
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <Camera size={18} strokeWidth={2} />
            </span>
          </button>
        </div>
        <div className="ml-28 mt-3 flex min-h-[28px] flex-wrap items-center gap-2">
          <button type="button" onClick={() => avatarInput.current?.click()} className="ds-btn ds-btn-tertiary ds-btn-sm">
            Change icon
          </button>
          {(files.avatar || files.cover) && <span className="ds-caption">Saved when you press Save changes</span>}
        </div>
        <input ref={avatarInput} type="file" accept="image/*" className="hidden" onChange={(e) => (pick("avatar", e.target.files?.[0]), (e.target.value = ""))} />
        <input ref={coverInput} type="file" accept="image/*" className="hidden" onChange={(e) => (pick("cover", e.target.files?.[0]), (e.target.value = ""))} />
      </SettingsSection>

      <SettingsSection title="About">
        <div className="flex flex-col gap-5">
          <Field label="Name" hint="The name is part of every link to the project, so it stays as it is.">
            <input value={project.name} readOnly disabled className="ds-input cursor-not-allowed text-white/60" />
          </Field>
          <Field label="What is it?" count={form.description.length} max={300} error={descError}>
            <textarea value={form.description} onChange={(e) => set("description", e.target.value.slice(0, 300))} rows={4} className="ds-textarea scroll" placeholder="What you're building and who it's for." />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Topics"
        description="People find projects by these in Discover and search."
        action={<span className={twMerge("ds-caption pt-1", form.tags.length >= MIN_TAGS && "text-[#6EE7A0]")}>{form.tags.length}/{MAX_TAGS} · at least {MIN_TAGS}</span>}
      >
        {form.tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {form.tags.map((t) => (
              <span key={t} className="ds-tag pr-1">
                {t}
                <button type="button" onClick={() => toggleTag(t)} className="rounded-full p-0.5 hover:bg-primary/30" aria-label={`Remove ${t}`}>
                  <X size={12} strokeWidth={2.5} />
                </button>
              </span>
            ))}
          </div>
        )}
        <label className="ds-search">
          <Search size={16} strokeWidth={1.75} />
          <input value={find} onChange={(e) => setFind(e.target.value)} placeholder={form.tags.length >= MAX_TAGS ? "That's the most topics a project can have" : "Find a topic"} disabled={form.tags.length >= MAX_TAGS} aria-label="Find a topic" />
        </label>
        {form.tags.length < MAX_TAGS && (
          <div className="scroll mt-3 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
            {shown.map((t) => (
              <button key={t} type="button" onClick={() => toggleTag(t)} className="ds-chip">
                {t}
              </button>
            ))}
            {!shown.length && <p className="ds-meta">No topic matches &ldquo;{find}&rdquo;.</p>}
          </div>
        )}
        {tagError && <p className="mt-3 text-[13px] text-[#FF8080]">{tagError}</p>}
      </SettingsSection>

      <SettingsSection title="Status" description="Where the project is at. People looking for a team only see projects that are recruiting.">
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Status">
          {STATUSES.map((s) => (
            <label key={s.value} className={twMerge("flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors", form.status === s.value ? "border-primary/60 bg-primary/[0.06]" : "border-blackLighter hover:border-white/20")}>
              <input type="radio" name="status" className="ds-radio mt-0.5" checked={form.status === s.value} onChange={() => set("status", s.value)} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{s.label}</span>
                <span className="ds-meta block">{s.about}</span>
              </span>
            </label>
          ))}
        </div>
        <SettingRow className="mt-4 flex-col items-stretch sm:flex-row sm:items-center" title="Time needed" description="About how much time each person should have. People see whether it fits the hours on their profile.">
          <Select value={form.hours} onChange={(v) => set("hours", v)} label="Time needed" className="w-full sm:w-48" options={[{ value: "", label: "Not saying" }, ...HOURS.map((h) => ({ value: h, label: h }))]} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection title="Visibility">
        <SettingRow title="Show in Discover" description="When this is off, the project is hidden from Discover and search. People with the link can still see it and ask to join.">
          <Switch checked={form.listed} onChange={(v) => set("listed", v)} label="Show in Discover" />
        </SettingRow>
      </SettingsSection>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={() => (setForm(initial), setFiles({}))} />
    </>
  );
}
