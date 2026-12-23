"use client";
// Setting up a profile, right after signing up: who you are, what you do, what you're here for, then the skills
// and topics that matching runs on. Same frame as signing in. Every answer lands where the rest of the app
// reads it: the profile's title and time (Explore > People, Discover's "Fits my time"), skills, and the
// interest metrics that recommendations use.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Code2, ImagePlus, Loader2, LogOut, PenTool, Plus, Rocket, Search, Sparkles, UsersRound, X } from "lucide-react";
import AuthShell, { AuthField } from "../components/AuthShell";
import Select from "@/ui/ds/Select";
import { ProjectAvatar } from "@/ui/standards/Cards";
import { avatarUrl } from "@/ui/ds";
import { createClient } from "@/utils/supabase/client";
import { updateProfileAvatar } from "@/lib/api/user/profile";
import { storeUserSetupMetrics } from "@/lib/api/user/user_metrics";
import { availableSkills } from "@/utils/data/skills";
import { availableTags } from "@/utils/data/tags";
import { HOURS } from "@/lib/hours";

const ROLES = [
  {
    value: "Designer",
    icon: PenTool,
    blurb: "Product, UI, UX, visual, motion",
    specialties: ["Product Designer", "UI Designer", "UX Designer", "UX Researcher", "Graphic Designer", "Motion Designer", "3D Designer", "Pixel Artist"],
    skills: ["Figma", "Prototyping", "Wireframing", "User Research", "Design Systems", "Interaction Design", "Visual Design", "Usability Testing", "Typography", "Illustration", "Motion Design", "Accessibility"],
  },
  {
    value: "Developer",
    icon: Code2,
    blurb: "Web, mobile, backend, games, ML",
    specialties: ["Frontend Developer", "Backend Developer", "Full Stack Developer", "Mobile Developer", "iOS Developer", "Game Developer", "ML Engineer", "DevOps Engineer"],
    skills: ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python", "SQL", "Git", "Tailwind CSS", "Swift", "Kotlin", "Docker"],
  },
  {
    value: "Other",
    label: "Something else",
    icon: Sparkles,
    blurb: "Product, data, sound, writing",
    specialties: ["Product Manager", "Data Analyst", "Sound Designer", "Writer", "Marketing", "QA Tester", "Community Manager"],
    skills: ["Product Management", "Project Management", "Data Analysis", "Copywriting", "Marketing", "User Research", "Agile", "Notion", "Communication", "Leadership"],
  },
];

const YEARS = [
  { value: "0", label: "Just starting out" },
  { value: "1", label: "1 year" },
  { value: "2", label: "2 years" },
  { value: "3", label: "3 years" },
  { value: "4", label: "4 years" },
  { value: "5", label: "5 to 9 years" },
  { value: "10", label: "10 years or more" },
];

const GOALS = [
  { value: "Create Projects", icon: Rocket, title: "Start a project", text: "I have an idea and need people to build it with." },
  { value: "Join Projects", icon: UsersRound, title: "Join a team", text: "I want to help build someone else's project." },
  { value: "Both", icon: Sparkles, title: "Both", text: "Start my own and join others when one fits." },
];

// what a project is about, not what it's built with (tools go in skills); search reaches every tag
const TOPICS = ["Education", "Health", "Games", "Music", "Social", "Productivity", "Sustainability", "Accessibility", "AI", "Open Source", "Mobile", "Web App", "Finance", "Art", "Food", "Outdoors", "Students", "Marketplace", "Data", "Collaboration"];

const MAX_SKILLS = 15;
const MIN_SKILLS = 3;
const MAX_TOPICS = 10;
const ALL_SKILLS = Array.from(new Set(availableSkills));
const ALL_TAGS = Array.from(new Set(availableTags));

type Step = "you" | "role" | "goal" | "projects" | "skills" | "topics";
type Project = { id: number; name: string; description?: string | null; tags?: string[] | null; status?: string | null; avatar_url?: string | null; looking_for?: { role: string }[] | null };

const cleanUsername = (v: string) => v.replace(/[^a-zA-Z0-9_.]/g, "").slice(0, 20);

export default function SetupProfile() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("you");
  const [error, setError] = useState<ReactNode>(null);
  const [busy, setBusy] = useState(false);

  const [userId, setUserId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);

  const [role, setRole] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [years, setYears] = useState("");

  const [goal, setGoal] = useState("");
  const [hours, setHours] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [skills, setSkills] = useState<string[]>([]);
  const [topics, setTopics] = useState<string[]>([]);

  const steps: Step[] = goal === "Create Projects" ? ["you", "role", "goal", "skills", "topics"] : ["you", "role", "goal", "projects", "skills", "topics"];
  const index = steps.indexOf(step);
  const last = index === steps.length - 1;
  const roleInfo = ROLES.find((r) => r.value === role);

  // start from what the account already knows: a name from Google or GitHub, a username from the email
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user;
      if (!u) return;
      setUserId(u.id);
      const meta = (u.user_metadata || {}) as Record<string, string>;
      setName((n) => n || meta.full_name || meta.name || "");
      setUsername((n) => n || cleanUsername(meta.user_name || meta.preferred_username || (u.email || "").split("@")[0]));
    });
    supabase
      .from("projects")
      .select("id, name, description, tags, status, avatar_url, looking_for")
      .then(({ data }) => setProjects((data as Project[]) || []));
  }, []);

  // a message goes away as soon as the answer changes
  useEffect(() => setError(null), [step, name, username, role, specialty, years, goal, skills, topics]);

  async function check(): Promise<ReactNode | null> {
    switch (step) {
      case "you": {
        if (name.trim().length < 2) return "Add your name, at least 2 letters.";
        if (username.length < 3) return "Pick a username, at least 3 characters.";
        const supabase = createClient();
        const { data } = await supabase.from("profiles").select("id").ilike("username", username).limit(1);
        if (data?.some((p: any) => p.id !== userId)) return `@${username} is taken. Try another.`;
        return null;
      }
      case "role":
        if (!role) return "Pick what you do.";
        if (!specialty) return "Pick the one that fits you best.";
        if (!years) return "Add how long you've been doing it.";
        return null;
      case "goal":
        if (!goal) return "Pick what you're here for.";
        return null;
      case "skills":
        if (skills.length < MIN_SKILLS) return `Pick at least ${MIN_SKILLS} skills, so we can match you.`;
        return null;
      case "topics":
        if (!topics.length) return "Pick at least one topic.";
        return null;
    }
    return null;
  }

  async function next() {
    setBusy(true);
    const problem = await check();
    setBusy(false);
    if (problem) return setError(problem);
    if (last) return finish();
    setStep(steps[index + 1]);
    window.scrollTo({ top: 0 });
  }

  function back() {
    if (index > 0) setStep(steps[index - 1]);
  }

  async function finish() {
    setBusy(true);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) throw new Error("Signed out");

      const avatar_url = avatar ? await updateProfileAvatar(user.id, avatar) : null;
      const n = Number(years);
      const { error: saveError } = await supabase
        .from("profiles")
        .update({
          display_name: name.trim(),
          full_name: name.trim(),
          username,
          ...(avatar_url ? { avatar_url } : {}),
          skills,
          aboutme: { title: specialty, subtitle: skills.slice(0, 2).join(" · "), bio: "" },
          availability: hours ? { status: "available", hours } : { status: "available" },
          setup: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);
      if (saveError) throw saveError;

      // recommendations read these; a failure here shouldn't stop someone getting in
      await storeUserSetupMetrics(user.id, {
        role,
        roleType: specialty,
        skills,
        tags: topics,
        projectPurpose: goal,
        developerYears: role === "Developer" ? n : 0,
        designerYears: role === "Designer" ? n : 0,
        projects: projects.filter((p) => picked.includes(p.id)).map((p) => ({ id: p.id, name: p.name })),
      }).catch(() => null);

      toast.success(`You're all set, ${name.trim().split(" ")[0]}`);
      router.replace("/home");
      router.refresh();
    } catch (e) {
      console.error(e);
      setError("We couldn't save your profile. Check your connection and try again.");
      setBusy(false);
    }
  }

  const HEADINGS: Record<Step, { title: string; text: string }> = {
    you: { title: "Set up your profile", text: "This is how people will see you." },
    role: { title: "What do you do?", text: "Owners look for people by this." },
    goal: { title: "What are you here for?", text: "This decides what we show you first. You can change it any time." },
    projects: { title: "Any of these catch your eye?", text: "Pick the ones you'd like to hear from. You can skip this." },
    skills: { title: "What are you good at?", text: `Pick ${MIN_SKILLS} or more. Projects that need them get suggested to you.` },
    topics: { title: "What would you like to work on?", text: `Pick up to ${MAX_TOPICS} topics.` },
  };

  return (
    <AuthShell
      headline={
        <>
          Tell us what
          <br />
          you make.
        </>
      }
      wide
      nav={
        <form action="/auth/signout" method="post">
          <button className="ds-btn ds-btn-ghost -ml-3 px-3">
            <LogOut size={16} strokeWidth={2} /> Sign out
          </button>
        </form>
      }
    >
      <div className="mb-8 flex flex-col gap-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= index ? "bg-primary" : "bg-white/15"}`} />
          ))}
        </div>
        <p className="ds-overline">
          Step {index + 1} of {steps.length}
        </p>
      </div>

      <h1 className="text-[28px] font-bold leading-9 tracking-tight">{HEADINGS[step].title}</h1>
      <p className="mt-1.5 text-sm leading-6 text-white/60">{HEADINGS[step].text}</p>

      <form
        className="mt-7 flex flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) next();
        }}
        noValidate
      >
        {step === "you" && <You name={name} setName={setName} username={username} setUsername={setUsername} avatar={avatar} setAvatar={setAvatar} />}
        {step === "role" && <Role role={role} setRole={setRole} specialty={specialty} setSpecialty={setSpecialty} years={years} setYears={setYears} />}
        {step === "goal" && <Goal goal={goal} setGoal={setGoal} hours={hours} setHours={setHours} />}
        {step === "projects" && <Projects projects={projects} specialty={specialty} related={roleInfo?.specialties || []} picked={picked} setPicked={setPicked} />}
        {step === "skills" && <Picker key="skills" value={skills} onChange={setSkills} max={MAX_SKILLS} suggested={roleInfo?.skills || []} all={ALL_SKILLS} noun="skill" placeholder="Search skills, like Figma or React" />}
        {step === "topics" && (
          <Picker
            key="topics"
            value={topics}
            onChange={setTopics}
            max={MAX_TOPICS}
            suggested={TOPICS}
            all={ALL_TAGS}
            noun="topic"
            placeholder="Search topics"
          />
        )}

        {error && (
          <p role="alert" className="mt-5 text-[13px] leading-5 text-[#FF8080]">
            {error}
          </p>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          {index > 0 ? (
            <button type="button" onClick={back} disabled={busy} className="ds-btn ds-btn-tertiary h-11 px-5">
              Back
            </button>
          ) : (
            <span />
          )}
          <button type="submit" disabled={busy} className="ds-btn ds-btn-primary h-11 min-w-[132px] px-6" aria-busy={busy}>
            {busy && last ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving
              </>
            ) : last ? (
              "Finish"
            ) : step === "projects" && !picked.length ? (
              "Skip"
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </form>
    </AuthShell>
  );
}

/* ---------- Step 1: name, username, photo ---------- */
function You({
  name,
  setName,
  username,
  setUsername,
  avatar,
  setAvatar,
}: {
  name: string;
  setName: (v: string) => void;
  username: string;
  setUsername: (v: string) => void;
  avatar: File | null;
  setAvatar: (f: File | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (avatar ? URL.createObjectURL(avatar) : null), [avatar]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const choose = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("That isn't a picture. Try a JPG or PNG.");
    if (f.size > 5 * 1024 * 1024) return toast.error("That picture is over 5 MB. Try a smaller one.");
    setAvatar(f);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => input.current?.click()} className="group relative size-20 shrink-0 overflow-hidden rounded-full bg-blackLight" aria-label="Choose a profile photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview || avatarUrl(null)} alt="" className="size-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/55 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <ImagePlus size={20} strokeWidth={1.75} />
          </span>
        </button>
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => input.current?.click()} className="ds-btn ds-btn-tertiary ds-btn-sm">
              {avatar ? "Change photo" : "Add a photo"}
            </button>
            {avatar && (
              <button type="button" onClick={() => setAvatar(null)} className="ds-btn ds-btn-ghost ds-btn-sm">
                Remove
              </button>
            )}
          </div>
          <p className="ds-caption">Optional. JPG or PNG, up to 5 MB.</p>
        </div>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => (choose(e.target.files?.[0]), (e.target.value = ""))} />
      </div>

      <AuthField id="name" label="Your name">
        <input id="name" value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} className="ds-input h-11 px-5" placeholder="Alex Kim" autoComplete="name" autoFocus />
      </AuthField>

      <AuthField id="username" label="Username" aside={<span className="ds-caption">Can&apos;t be changed later</span>}>
        <div className="relative">
          <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-sm text-white/45">@</span>
          <input
            id="username"
            value={username}
            onChange={(e) => setUsername(cleanUsername(e.target.value))}
            className="ds-input h-11 pl-9 pr-5"
            placeholder="alexkim"
            autoComplete="username"
            spellCheck={false}
            aria-describedby="username-hint"
          />
        </div>
        <p id="username-hint" className="ds-caption">
          Letters, numbers, dots and underscores. People find you as @{username || "you"}.
        </p>
      </AuthField>
    </div>
  );
}

/* ---------- Step 2: what you do ---------- */
function Role({
  role,
  setRole,
  specialty,
  setSpecialty,
  years,
  setYears,
}: {
  role: string;
  setRole: (v: string) => void;
  specialty: string;
  setSpecialty: (v: string) => void;
  years: string;
  setYears: (v: string) => void;
}) {
  const info = ROLES.find((r) => r.value === role);
  return (
    <div className="flex flex-col gap-6">
      <div role="radiogroup" aria-label="What you do" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {ROLES.map((r) => (
          <ChoiceCard
            key={r.value}
            checked={role === r.value}
            onSelect={() => {
              if (role !== r.value) setSpecialty("");
              setRole(r.value);
            }}
            icon={r.icon}
            title={r.label || r.value}
            text={r.blurb}
            compact
          />
        ))}
      </div>

      {info && (
        <>
          <div className="flex flex-col gap-2.5">
            <p className="text-sm font-medium text-white/80">Which fits you best?</p>
            <div role="radiogroup" aria-label="Which fits you best" className="flex flex-wrap gap-2">
              {info.specialties.map((s) => (
                <button key={s} type="button" role="radio" aria-checked={specialty === s} onClick={() => setSpecialty(s)} className={`ds-chip h-8 px-3.5 text-[13px] ${specialty === s ? "ds-chip-active" : ""}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-medium text-white/80">How long have you been doing it?</p>
            <Select value={years} onChange={setYears} options={YEARS} label="Years of experience" className="h-11" />
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Step 3: what you're here for, and time ---------- */
function Goal({ goal, setGoal, hours, setHours }: { goal: string; setGoal: (v: string) => void; hours: string; setHours: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div role="radiogroup" aria-label="What you're here for" className="flex flex-col gap-3">
        {GOALS.map((g) => (
          <ChoiceCard key={g.value} checked={goal === g.value} onSelect={() => setGoal(g.value)} icon={g.icon} title={g.title} text={g.text} />
        ))}
      </div>
      <div className="flex flex-col gap-2.5">
        <p className="text-sm font-medium text-white/80">
          Time you can give a project <span className="font-normal text-white/45">(optional)</span>
        </p>
        <div role="radiogroup" aria-label="Time you can give a project" className="flex flex-wrap gap-2">
          {HOURS.map((h) => (
            <button key={h} type="button" role="radio" aria-checked={hours === h} onClick={() => setHours(hours === h ? "" : h)} className={`ds-chip h-8 px-3.5 text-[13px] ${hours === h ? "ds-chip-active" : ""}`}>
              {h}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 4: projects to hear from ---------- */
function Projects({ projects, specialty, related, picked, setPicked }: { projects: Project[]; specialty: string; related: string[]; picked: number[]; setPicked: (v: number[]) => void }) {
  // open teams only: the ones that need exactly what you do first, then the ones that need something close
  const open = (p: Project) => p.looking_for || [];
  const needs = (p: Project) => open(p).find((l) => l.role === specialty) || open(p).find((l) => related.includes(l.role));
  const rank = (p: Project) => (open(p).some((l) => l.role === specialty) ? 2 : needs(p) ? 1 : 0);
  const list = projects.filter((p) => (p.status || "recruiting") === "recruiting").sort((a, b) => rank(b) - rank(a));
  if (!list.length) return <p className="ds-meta">No teams are looking for people right now. You'll hear when one is.</p>;
  return (
    <ul className="flex flex-col gap-2">
      {list.map((p) => {
        const on = picked.includes(p.id);
        const need = needs(p);
        return (
          <li key={p.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => setPicked(on ? picked.filter((id) => id !== p.id) : [...picked, p.id])}
              className={`flex w-full items-center gap-3.5 rounded-2xl border p-3 text-left transition-colors ${on ? "border-primary bg-primary/10" : "border-blackLighter bg-[#151515] hover:border-white/20 hover:bg-blackLight"}`}
            >
              <ProjectAvatar name={p.name} size={44} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  {p.name}
                  {need && (
                    <span className="truncate text-xs font-medium text-[#4ADE80]">
                      Needs {/^[aeio]/i.test(need.role) ? "an" : "a"} {need.role}
                    </span>
                  )}
                </span>
                {p.description && <span className="line-clamp-1 text-[13px] leading-5 text-white/55">{p.description}</span>}
              </span>
              <Tick on={on} square />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Steps 5 and 6: skills and topics ---------- */
function Picker({ value, onChange, max, suggested, all, noun, placeholder }: { value: string[]; onChange: (v: string[]) => void; max: number; suggested: string[]; all: string[]; noun: string; placeholder: string }) {
  const [q, setQ] = useState("");
  const full = value.length >= max;
  const has = (s: string) => value.some((v) => v.toLowerCase() === s.toLowerCase());
  const add = (s: string) => {
    const t = s.trim();
    if (!t || has(t) || full) return;
    onChange([...value, t]);
    setQ("");
  };
  const query = q.trim().toLowerCase();
  const options = query ? all.filter((s) => s.toLowerCase().includes(query) && !has(s)).slice(0, 24) : suggested.filter((s) => !has(s));
  const exact = all.some((s) => s.toLowerCase() === query) || has(q);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        {value.length ? (
          value.map((s) => (
            <span key={s} className="ds-chip ds-chip-active h-8 pl-3.5 pr-1.5 text-[13px]">
              {s}
              <button type="button" onClick={() => onChange(value.filter((v) => v !== s))} className="rounded-full p-0.5 text-white/75 hover:bg-white/15 hover:text-white" aria-label={`Remove ${s}`}>
                <X size={13} strokeWidth={2.5} />
              </button>
            </span>
          ))
        ) : (
          <span className="ds-meta">No {noun}s picked yet.</span>
        )}
        <span className="ml-auto ds-caption">
          {value.length}/{max}
        </span>
      </div>

      <div className="relative">
        <Search size={17} strokeWidth={1.75} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(all.find((s) => s.toLowerCase() === query) || q);
            }
          }}
          disabled={full}
          className="ds-input h-11 pl-11 pr-5"
          placeholder={full ? `That's the most ${noun}s you can pick` : placeholder}
          aria-label={placeholder}
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <p className="ds-overline">{query ? "Matches" : "Suggested"}</p>
        <div className="flex flex-wrap gap-2">
          {options.map((s) => (
            <button key={s} type="button" onClick={() => add(s)} disabled={full} className="ds-chip h-8 px-3.5 text-[13px] disabled:opacity-40">
              <Plus size={13} strokeWidth={2.25} className="-ml-0.5 text-white/50" />
              {s}
            </button>
          ))}
          {query && !exact && (
            <button type="button" onClick={() => add(q)} disabled={full} className="ds-chip h-8 px-3.5 text-[13px] disabled:opacity-40">
              <Plus size={13} strokeWidth={2.25} className="-ml-0.5 text-white/50" />
              Add &ldquo;{q.trim()}&rdquo;
            </button>
          )}
          {!options.length && !query && <span className="ds-meta">Search for more.</span>}
        </div>
      </div>
    </div>
  );
}

/* ---------- shared pieces ---------- */
function ChoiceCard({ checked, onSelect, icon: Icon, title, text, compact }: { checked: boolean; onSelect: () => void; icon: typeof Rocket; title: string; text: string; compact?: boolean }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={`relative flex rounded-2xl border text-left transition-colors ${compact ? "flex-row items-center gap-3 p-4 sm:flex-col sm:items-start" : "items-center gap-4 p-4"} ${
        checked ? "border-primary bg-primary/10" : "border-blackLighter bg-[#151515] hover:border-white/20 hover:bg-blackLight"
      }`}
    >
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors ${checked ? "bg-primary text-white" : "bg-blackLight text-white/80"}`}>
        <Icon size={19} strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-[13px] leading-5 text-white/55">{text}</span>
      </span>
      <span className={compact ? "sm:absolute sm:right-3 sm:top-3" : ""}>
        <Tick on={checked} />
      </span>
    </button>
  );
}

function Tick({ on, square }: { on: boolean; square?: boolean }) {
  return (
    <span className={`grid size-5 shrink-0 place-items-center border transition-colors ${square ? "rounded-md" : "rounded-full"} ${on ? "border-transparent bg-primary text-white" : "border-white/25"}`}>
      {on && <Check size={12} strokeWidth={3} />}
    </span>
  );
}
