"use client";
// Joining: what someone sees when they ask to join. A welcome note from the team, and up to five questions
// they answer. The answers show up on the Requests to join page.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ChevronRight, Copy, Inbox, MessageCircleQuestion, Plus, RefreshCw, Trash2 } from "lucide-react";
import { inviteUrl, resetInvite } from "@/lib/invites";
import { createClient } from "@/utils/supabase/client";
import { Field, SaveBar, SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import { useProjectSettings } from "../Shell";

const MAX_QUESTIONS = 5;
const SUGGESTED = [
  "What would you like to work on here?",
  "What have you built or designed before? Links welcome.",
  "How many hours a week can you give the project?",
  "What do you want to learn from this project?",
  "Which time zone are you in?",
];
type Form = { msg: string; questions: string[] };

export default function JoiningSettings() {
  const { project, setProject } = useProjectSettings();
  const [origin, setOrigin] = useState("");
  const [making, setMaking] = useState(false);
  useEffect(() => setOrigin(location.origin), []);
  const link = project.invite_code ? `${origin}/invite/${project.invite_code}` : "";
  const copy = () => {
    if (!project.invite_code) return;
    navigator.clipboard?.writeText(inviteUrl(project.invite_code));
    toast.success("Invite link copied");
  };
  const remake = async () => {
    if (making) return;
    setMaking(true);
    const had = !!project.invite_code;
    const code = await resetInvite(project.id, project.name);
    setMaking(false);
    if (!code) return toast.error("Couldn't make a link. Try again.");
    setProject({ ...project, invite_code: code });
    navigator.clipboard?.writeText(inviteUrl(code));
    toast.success(had ? "New link copied. The old one stopped working." : "Invite link made and copied");
  };
  const [rowId, setRowId] = useState<number | null>(null);
  const [saved, setSaved] = useState<Form | null>(null);
  const [form, setForm] = useState<Form>({ msg: "", questions: [] });
  const [waiting, setWaiting] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.from("project_questionaire").select("id, msg_from_owner, questions").eq("project_id", project.id).maybeSingle(),
      supabase.from("project_questionaire_responses").select("id").eq("project_id", project.id).eq("status", "pending"),
    ]).then(([{ data: q }, { data: r }]) => {
      const f = { msg: (q as any)?.msg_from_owner || "", questions: (((q as any)?.questions as string[]) || []).filter((x) => x?.trim()) };
      setRowId((q as any)?.id ?? null);
      setSaved(f);
      setForm(f);
      setWaiting(((r as any[]) || []).length);
    });
  }, [project.id]);

  const clean = useMemo(() => ({ msg: form.msg.trim(), questions: form.questions.map((q) => q.trim()) }), [form]);
  const dirty = !!saved && JSON.stringify(clean) !== JSON.stringify(saved);
  const emptyAt = (i: number) => !clean.questions[i];
  const setQ = (i: number, v: string) => setForm((f) => ({ ...f, questions: f.questions.map((q, j) => (j === i ? v.slice(0, 150) : q)) }));
  const move = (i: number, d: -1 | 1) =>
    setForm((f) => {
      const qs = [...f.questions];
      [qs[i], qs[i + d]] = [qs[i + d], qs[i]];
      return { ...f, questions: qs };
    });
  const add = (q = "") => form.questions.length < MAX_QUESTIONS && setForm((f) => ({ ...f, questions: [...f.questions, q] }));

  const save = async () => {
    if (saving) return;
    if (clean.questions.some((q) => !q)) return toast.error("Write the empty question, or remove it");
    setSaving(true);
    const supabase = createClient();
    const row = { msg_from_owner: clean.msg, questions: clean.questions, updated_at: new Date().toISOString() };
    const { data, error } = rowId
      ? await supabase.from("project_questionaire").update(row as any).eq("id", rowId).select("id").maybeSingle()
      : await supabase.from("project_questionaire").insert({ ...row, project_id: project.id, project_name: project.name } as any).select("id").maybeSingle();
    setSaving(false);
    if (error) return toast.error("Couldn't save. Try again.");
    if (!rowId && data) setRowId((data as any).id);
    setSaved(clean);
    setForm(clean);
    toast.success("Joining saved");
  };

  if (!saved) return <SettingsHeader title="Joining" />;

  const requests = `/project/${encodeURIComponent(project.name)}/requests`;
  return (
    <>
      <SettingsHeader title="Joining" description="What people see when they ask to join. They pick one of your open roles, read your note and answer your questions." />

      {waiting > 0 && (
        <Link href={requests} className="ds-card mb-6 flex items-center gap-3 px-4 py-3 text-white transition-colors hover:bg-white/[0.06]">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-[#8FB4FF]">
            <Inbox size={17} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">
              {waiting} {waiting === 1 ? "person is" : "people are"} waiting to join
            </span>
            <span className="ds-meta">Their answers are on Requests to join</span>
          </span>
          <ChevronRight size={18} className="text-white/40" />
        </Link>
      )}

      <SettingsSection
        title="Invite link"
        description="Send it to people you want on the team. It opens the join form for them, even when you aren't recruiting. They still answer your questions."
      >
        {link ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Invite link" className="ds-input min-w-0 flex-1 text-white/80" />
            <div className="flex gap-2">
              <button type="button" onClick={copy} className="ds-btn ds-btn-secondary flex-1 sm:flex-none">
                <Copy size={16} /> Copy
              </button>
              <button type="button" onClick={remake} disabled={making} className="ds-btn ds-btn-tertiary flex-1 sm:flex-none" title="Make a new link. The old one stops working.">
                <RefreshCw size={16} /> New link
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={remake} disabled={making} className="ds-btn ds-btn-secondary">
            Make an invite link
          </button>
        )}
      </SettingsSection>

      <SettingsSection title="Note from the team" description="Shown above the questions. Say what the project needs and what joining looks like.">
        <Field count={form.msg.length} max={300}>
          <textarea
            value={form.msg}
            onChange={(e) => setForm((f) => ({ ...f, msg: e.target.value.slice(0, 300) }))}
            placeholder="Hi! We meet on Sundays and ship something small every week. Tell us a bit about you."
            aria-label="Note from the team"
            rows={3}
            className="ds-textarea"
          />
        </Field>
      </SettingsSection>

      <SettingsSection
        title="Questions"
        description={form.questions.length ? `Everyone who asks to join answers all ${form.questions.length === 1 ? "of it" : form.questions.length}. Keep it short.` : "No questions: people only pick a role."}
        action={
          form.questions.length < MAX_QUESTIONS && (
            <button type="button" onClick={() => add()} className="ds-btn ds-btn-tertiary ds-btn-sm">
              <Plus size={14} strokeWidth={2.25} /> Add a question
            </button>
          )
        }
      >
        {form.questions.length ? (
          <ol className="flex flex-col gap-2">
            {form.questions.map((q, i) => (
              <li key={i}>
                <div className="flex items-center gap-2">
                  <span className="w-5 shrink-0 text-right text-sm font-semibold tabular-nums text-white/40">{i + 1}</span>
                  <input
                    value={q}
                    onChange={(e) => setQ(i, e.target.value)}
                    placeholder="Ask something, like What would you like to work on?"
                    aria-label={`Question ${i + 1}`}
                    autoFocus={!q && i === form.questions.length - 1 && dirty}
                    className="ds-input min-w-0 flex-1"
                  />
                  <div className="flex shrink-0 items-center">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="ds-icon-btn ds-icon-btn-sm disabled:opacity-25" aria-label="Move up" title="Move up">
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === form.questions.length - 1} className="ds-icon-btn ds-icon-btn-sm disabled:opacity-25" aria-label="Move down" title="Move down">
                      <ArrowDown size={15} />
                    </button>
                    <button type="button" onClick={() => setForm((f) => ({ ...f, questions: f.questions.filter((_, j) => j !== i) }))} className="ds-icon-btn ds-icon-btn-md" aria-label={`Remove question ${i + 1}`} title="Remove">
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
                {emptyAt(i) && dirty && <p className="mt-1 pl-7 text-[13px] text-[#FF8080]">Write the question, or remove it.</p>}
              </li>
            ))}
          </ol>
        ) : (
          <div className="flex flex-col items-center rounded-xl bg-blackLight/60 px-6 py-8 text-center">
            <MessageCircleQuestion size={26} className="mb-2 text-white/30" />
            <p className="text-sm font-semibold">No questions</p>
            <p className="ds-meta mt-0.5">Add your own, or pick one below.</p>
          </div>
        )}

        {form.questions.length < MAX_QUESTIONS && SUGGESTED.some((s) => !clean.questions.includes(s)) && (
          <div className="mt-5">
            <p className="ds-overline mb-2">Ideas</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED.filter((s) => !clean.questions.includes(s)).map((s) => (
                <button key={s} type="button" onClick={() => add(s)} className="ds-chip text-left">
                  <Plus size={12} strokeWidth={2.5} className="shrink-0" /> {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {waiting > 0 && dirty && <p className="ds-caption mt-4">People already waiting keep the answers they gave to your old questions.</p>}
      </SettingsSection>

      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={() => setForm(saved)} />
    </>
  );
}
