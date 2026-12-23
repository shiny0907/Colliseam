"use client";
// Profile settings: everything people see on your profile, saved together with one button.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { avatarUrl, storageUrl } from "@/ui/ds";
import Select from "@/ui/ds/Select";
import Switch from "@/ui/ds/Switch";
import { forgetHoverCard } from "@/ui/ds/UserHoverCard";
import { Field, SaveBar, SettingRow, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";

type LinkRow = { name: string; url: string };
type Form = {
  full_name: string;
  title: string;
  subtitle: string;
  bio: string;
  skills: string[];
  open: boolean;
  hours: string;
  website: string;
  links: LinkRow[];
};

const HOURS = ["Up to 5 hrs/week", "5-10 hrs/week", "10-20 hrs/week", "20-30 hrs/week", "30+ hrs/week"];
const MAX_SKILLS = 15;
const MAX_LINKS = 5;

const withScheme = (u: string) => (!u.trim() ? "" : /^https?:\/\//i.test(u.trim()) ? u.trim() : `https://${u.trim()}`);
const validUrl = (u: string) => {
  try {
    const x = new URL(withScheme(u));
    return /\./.test(x.hostname);
  } catch {
    return false;
  }
};

export default function ProfileSettings() {
  const router = useRouter();
  const { user } = useUser();
  const me = user?.id;
  const [username, setUsername] = useState("");
  const [saved, setSaved] = useState<Form | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [pics, setPics] = useState<{ avatar: string | null; banner: string | null }>({ avatar: null, banner: null });
  const [files, setFiles] = useState<{ avatar?: File; banner?: File }>({});
  const [skill, setSkill] = useState("");
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!me) return;
    createClient()
      .from("profiles")
      .select("username, full_name, aboutme, skills, availability, website, connections, avatar_url, banner_url")
      .eq("id", me)
      .maybeSingle()
      .then(({ data }) => {
        const p = (data || {}) as any;
        const about = p.aboutme && typeof p.aboutme === "object" ? p.aboutme : {};
        const f: Form = {
          full_name: p.full_name || "",
          title: about.title || "",
          subtitle: about.subtitle || "",
          bio: about.bio || "",
          skills: Array.isArray(p.skills) ? p.skills : [],
          open: p.availability?.status === "available",
          hours: p.availability?.hours || "",
          website: p.website || "",
          links: Array.isArray(p.connections) ? p.connections.map((c: any) => ({ name: c.name || "", url: c.url || "" })) : [],
        };
        setUsername(p.username || "");
        setSaved(f);
        setForm(f);
        setPics({ avatar: p.avatar_url || null, banner: p.banner_url || null });
      });
  }, [me]);

  // previews for pictures picked but not saved yet
  const preview = useMemo(
    () => ({ avatar: files.avatar ? URL.createObjectURL(files.avatar) : null, banner: files.banner ? URL.createObjectURL(files.banner) : null }),
    [files],
  );
  useEffect(() => () => Object.values(preview).forEach((u) => u && URL.revokeObjectURL(u)), [preview]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const dirty = !!form && !!saved && (JSON.stringify(form) !== JSON.stringify(saved) || !!files.avatar || !!files.banner);

  const errors = useMemo(() => {
    if (!form) return {} as Record<string, string>;
    const e: Record<string, string> = {};
    if (form.full_name.trim().length < 2) e.full_name = "Add your name, at least 2 characters.";
    if (form.website && !validUrl(form.website)) e.website = "That doesn't look like a web address.";
    form.links.forEach((l, i) => {
      if (l.url && !validUrl(l.url)) e[`link${i}`] = "That doesn't look like a web address.";
      else if (l.url && !l.name.trim()) e[`link${i}`] = "Give this link a name, like GitHub.";
    });
    return e;
  }, [form]);

  const pick = (kind: "avatar" | "banner", file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Pick a picture file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Pictures can be up to 5 MB");
    setFiles((f) => ({ ...f, [kind]: file }));
  };

  const addSkill = (raw: string) => {
    if (!form) return;
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    let next = [...form.skills];
    for (const s of parts) {
      if (next.length >= MAX_SKILLS) break;
      if (!next.some((x) => x.toLowerCase() === s.toLowerCase())) next.push(s.slice(0, 30));
    }
    set("skills", next);
    setSkill("");
  };

  const upload = async (bucket: string, file: File) => {
    const ext = (file.name.split(".").pop() || "png").toLowerCase();
    const path = `${me}-${Date.now()}.${ext}`;
    const { error } = await createClient().storage.from(bucket).upload(path, file, { upsert: true });
    if (error) throw error;
    return path;
  };

  const save = async () => {
    if (!form || !me || saving) return;
    setTried(true);
    if (Object.keys(errors).length) return toast.error("Fix the fields marked in red first");
    setSaving(true);
    try {
      const patch: Record<string, any> = {
        full_name: form.full_name.trim(),
        display_name: form.full_name.trim(),
        aboutme: { title: form.title.trim(), subtitle: form.subtitle.trim(), bio: form.bio.trim() },
        skills: form.skills,
        availability: form.open ? { status: "available", hours: form.hours || undefined } : { status: "busy" },
        website: withScheme(form.website) || null,
        connections: form.links.filter((l) => l.url.trim()).map((l) => ({ name: l.name.trim(), url: withScheme(l.url) })),
        updated_at: new Date().toISOString(),
      };
      if (files.avatar) patch.avatar_url = await upload("avatars", files.avatar);
      if (files.banner) patch.banner_url = await upload("banner", files.banner);
      const { error } = await createClient().from("profiles").update(patch as any).eq("id", me);
      if (error) throw error;
      const clean = { ...form, full_name: patch.full_name, website: patch.website || "", links: patch.connections };
      setForm(clean);
      setSaved(clean);
      setPics((p) => ({ avatar: patch.avatar_url || p.avatar, banner: patch.banner_url || p.banner }));
      setFiles({});
      setTried(false);
      forgetHoverCard(username);
      toast.success("Profile saved");
      router.refresh();
    } catch {
      toast.error("Couldn't save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setForm(saved);
    setFiles({});
    setTried(false);
    setSkill("");
  };

  if (!form) {
    return (
      <>
        <SettingsHeader title="Profile" description="What people see when they open your profile or hover your name." />
        {[220, 360, 140].map((h) => (
          <div key={h} className="ds-card mb-4 animate-pulse" style={{ height: h }} />
        ))}
      </>
    );
  }

  const err = (k: string) => (tried ? errors[k] : undefined);
  const banner = preview.banner || (pics.banner ? storageUrl("banner", pics.banner) : "");

  return (
    <>
      <SettingsHeader
        title="Profile"
        description="What people see when they open your profile or hover your name."
        action={
          username && (
            <Link href={`/profile/${username}`} className="ds-btn ds-btn-tertiary ds-btn-sm hidden sm:inline-flex">
              View profile
            </Link>
          )
        }
      />

      <SettingsSection title="Pictures" description="Your profile picture shows everywhere you post. The cover sits at the top of your profile.">
        <div className="relative">
          <button
            type="button"
            onClick={() => bannerInput.current?.click()}
            className="group relative block h-28 w-full overflow-hidden rounded-xl bg-gradient-to-br from-primary/40 via-[#8FB4FF]/10 to-blackLight sm:h-36"
            aria-label="Change cover picture"
          >
            {banner && <img src={banner} alt="" className="size-full object-cover" />}
            <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors group-hover:bg-black/80">
              <Camera size={14} strokeWidth={2} /> Change cover
            </span>
          </button>
          <button
            type="button"
            onClick={() => avatarInput.current?.click()}
            className="group absolute -bottom-10 left-4 size-24 overflow-hidden rounded-full border-4 border-[#151515] bg-blackLight"
            aria-label="Change profile picture"
          >
            <img src={preview.avatar || avatarUrl(pics.avatar)} alt="" className="size-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <Camera size={20} strokeWidth={2} />
            </span>
          </button>
        </div>
        <div className="ml-32 mt-3 flex min-h-[28px] flex-wrap items-center gap-2">
          <button type="button" onClick={() => avatarInput.current?.click()} className="ds-btn ds-btn-tertiary ds-btn-sm">
            Change picture
          </button>
          {(files.avatar || files.banner) && <span className="ds-caption">Saved when you press Save changes</span>}
        </div>
        <input ref={avatarInput} type="file" accept="image/*" className="hidden" onChange={(e) => (pick("avatar", e.target.files?.[0]), (e.target.value = ""))} />
        <input ref={bannerInput} type="file" accept="image/*" className="hidden" onChange={(e) => (pick("banner", e.target.files?.[0]), (e.target.value = ""))} />
      </SettingsSection>

      <SettingsSection title="About you">
        <div className="flex flex-col gap-5">
          <Field label="Name" count={form.full_name.length} max={50} error={err("full_name")}>
            <input value={form.full_name} onChange={(e) => set("full_name", e.target.value.slice(0, 50))} className="ds-input" placeholder="Your name" autoComplete="name" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Role" count={form.title.length} max={40} hint="Shown big on your profile.">
              <input value={form.title} onChange={(e) => set("title", e.target.value.slice(0, 40))} className="ds-input" placeholder="Product Designer" />
            </Field>
            <Field label="Focus" count={form.subtitle.length} max={40} hint="A few words under your role.">
              <input value={form.subtitle} onChange={(e) => set("subtitle", e.target.value.slice(0, 40))} className="ds-input" placeholder="Mobile apps and design systems" />
            </Field>
          </div>
          <Field label="Bio" count={form.bio.length} max={300}>
            <textarea value={form.bio} onChange={(e) => set("bio", e.target.value.slice(0, 300))} rows={4} className="ds-textarea scroll" placeholder="What you make, what you want to work on, who you'd like to meet." />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection title="Skills" description="People search by these in Explore, and projects that need them are suggested to you." action={<span className="ds-caption pt-1">{form.skills.length}/{MAX_SKILLS}</span>}>
        {form.skills.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {form.skills.map((s) => (
              <span key={s} className="ds-chip pr-1">
                {s}
                <button type="button" onClick={() => set("skills", form.skills.filter((x) => x !== s))} className="rounded-full p-0.5 text-white/60 hover:bg-white/10 hover:text-white" aria-label={`Remove ${s}`}>
                  <X size={12} strokeWidth={2.5} />
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <input
            value={skill}
            onChange={(e) => (e.target.value.includes(",") ? addSkill(e.target.value) : setSkill(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.preventDefault(), addSkill(skill));
              else if (e.key === "Backspace" && !skill && form.skills.length) set("skills", form.skills.slice(0, -1));
            }}
            disabled={form.skills.length >= MAX_SKILLS}
            className="ds-input"
            placeholder={form.skills.length >= MAX_SKILLS ? "That's the most you can add" : "Add a skill, like Figma or React"}
            aria-label="Add a skill"
          />
          <button type="button" onClick={() => addSkill(skill)} disabled={!skill.trim()} className="ds-btn ds-btn-tertiary">
            Add
          </button>
        </div>
      </SettingsSection>

      <SettingsSection title="Availability">
        <SettingRow title="Open to new projects" description="Your profile says so, and you show up first in Explore > People.">
          <Switch checked={form.open} onChange={(v) => set("open", v)} label="Open to new projects" />
        </SettingRow>
        {form.open && (
          <SettingRow title="Time you can give" description="Helps owners know what to expect.">
            <Select
              value={form.hours}
              onChange={(v) => set("hours", v)}
              label="Time you can give"
              className="w-44 shrink-0"
              options={[{ value: "", label: "Not saying" }, ...[...new Set([...HOURS, ...(form.hours && !HOURS.includes(form.hours) ? [form.hours] : [])])].map((h) => ({ value: h, label: h }))]}
            />
          </SettingRow>
        )}
      </SettingsSection>

      <SettingsSection title="Links" description="Your portfolio and the places people can find your work.">
        <div className="flex flex-col gap-5">
          <Field label="Website" error={err("website")}>
            <input value={form.website} onChange={(e) => set("website", e.target.value)} className="ds-input" placeholder="yourname.com" inputMode="url" autoComplete="url" />
          </Field>
          {form.links.length > 0 && (
            <div className="flex flex-col gap-3">
              <span className="ds-field-label">Other links</span>
              {form.links.map((l, i) => (
                <div key={i} className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      value={l.name}
                      onChange={(e) => set("links", form.links.map((x, j) => (j === i ? { ...x, name: e.target.value.slice(0, 20) } : x)))}
                      className="ds-input w-32 shrink-0 sm:w-40"
                      placeholder="GitHub"
                      aria-label="Link name"
                    />
                    <input
                      value={l.url}
                      onChange={(e) => set("links", form.links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))}
                      className="ds-input min-w-0"
                      placeholder="github.com/you"
                      inputMode="url"
                      aria-label="Link address"
                    />
                    <button type="button" onClick={() => set("links", form.links.filter((_, j) => j !== i))} className="ds-icon-btn ds-icon-btn-md" aria-label="Remove link" title="Remove link">
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                  {err(`link${i}`) && <span className="pl-1 text-[13px] text-[#FF8080]">{err(`link${i}`)}</span>}
                </div>
              ))}
            </div>
          )}
          {form.links.length < MAX_LINKS && (
            <button type="button" onClick={() => set("links", [...form.links, { name: "", url: "" }])} className="ds-btn ds-btn-tertiary self-start">
              <Plus size={16} strokeWidth={2.25} /> Add a link
            </button>
          )}
        </div>
      </SettingsSection>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} />
    </>
  );
}
