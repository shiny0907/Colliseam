"use client";
// Vouches: a short note from someone you built a project with ("Worked with"). You can vouch for a
// teammate once per shared project; they're told, and it shows on their profile. The author or the
// person it's about can take it down.
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { HeartHandshake, Trash2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useProfile, useUser } from "@/lib/store/zustand/user";
import { blockBetween, notify } from "@/lib/social";
import { Avatar, avatarUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import Select from "@/ui/ds/Select";

type Person = { id: string; username: string; full_name?: string | null };
type Shared = { id: number; name: string };
export type Vouch = { id: number; from_id: string; to_id: string; project_id: number | null; project_name: string | null; note: string; created_at: string; from?: { username: string; full_name: string | null; avatar_url: string | null } };

const MAX = 280;
export const VOUCHES_EVENT = "colliseam:vouches";

/** Projects you and they are both on (owners count as members). */
export async function sharedProjects(me: string, other: string): Promise<Shared[]> {
  const supabase = createClient();
  const [{ data: a }, { data: b }] = await Promise.all([
    supabase.from("project_members").select("project_id").eq("user_id", me),
    supabase.from("project_members").select("project_id").eq("user_id", other),
  ]);
  const theirs = new Set(((b as any[]) || []).map((r) => r.project_id));
  const ids = [...new Set(((a as any[]) || []).map((r) => r.project_id))].filter((id) => theirs.has(id));
  if (!ids.length) return [];
  const { data } = await supabase.from("projects").select("id, name").in("id", ids);
  return ((data as any[]) || []) as Shared[];
}

export function VouchDialog({ person, open, onClose, project }: { person: Person; open: boolean; onClose: () => void; project?: Shared }) {
  const me = useUser((s) => s.user?.id);
  const profile = useProfile((s) => s.profile) as any;
  const [shared, setShared] = useState<Shared[] | null>(null);
  const [pick, setPick] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const first = (person.full_name || person.username).split(" ")[0];

  useEffect(() => {
    if (!open || !me) return;
    setNote("");
    sharedProjects(me, person.id).then((list) => {
      setShared(list);
      setPick(String(project?.id ?? list[0]?.id ?? ""));
    });
  }, [open, me, person.id, project?.id]);

  const send = async () => {
    const p = shared?.find((s) => String(s.id) === pick);
    if (!me || !p || !note.trim() || busy) return;
    if (await blockBetween(me, person.id)) return toast.error(`You can't vouch for ${first}`);
    setBusy(true);
    const supabase = createClient();
    const row = { from_id: me, to_id: person.id, project_id: p.id, project_name: p.name, note: note.trim(), created_at: new Date().toISOString() };
    // one vouch per person per project: saying it again replaces the old one
    const { data: had } = await supabase.from("endorsements").select("id").eq("from_id", me).eq("to_id", person.id).eq("project_id", p.id).maybeSingle();
    const { error } = had ? await supabase.from("endorsements").update({ note: row.note } as any).eq("id", (had as any).id) : await supabase.from("endorsements").insert(row as any);
    setBusy(false);
    if (error) return toast.error("Couldn't send your vouch. Try again.");
    if (!had)
      await notify({
        type: "endorsement",
        to: person.id,
        from: { id: me, username: profile?.username || "Someone", avatar_url: profile?.avatar_url },
        title: "New vouch",
        content: `${profile?.username || "A teammate"} vouched for you on ${p.name}`,
        url: `/profile/${person.username}#vouches`,
      });
    window.dispatchEvent(new Event(VOUCHES_EVENT));
    toast.success(had ? "Vouch updated" : `You vouched for ${first}`);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Vouch for ${person.full_name || person.username}`}
      width={480}
      footer={
        shared?.length ? (
          <>
            <button type="button" onClick={onClose} className="ds-btn ds-btn-ghost">
              Cancel
            </button>
            <button type="button" onClick={send} disabled={!note.trim() || busy} className="ds-btn ds-btn-primary">
              Vouch
            </button>
          </>
        ) : (
          <button type="button" onClick={onClose} className="ds-btn ds-btn-primary">
            OK
          </button>
        )
      }
    >
      {shared === null ? (
        <div className="h-28 animate-pulse rounded-xl bg-blackLight" />
      ) : !shared.length ? (
        <p className="text-sm leading-6 text-white/70">You can vouch for people you&apos;ve built a project with. Once you and {first} are on the same team, you can vouch for them here.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-6 text-white/70">Say what {first} was like to build with. It shows on their profile under Worked with.</p>
          {shared.length > 1 && <Select label="Project" value={pick} onChange={setPick} options={shared.map((s) => ({ value: String(s.id), label: s.name }))} />}
          <div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, MAX))}
              rows={4}
              autoFocus
              placeholder={`${first} made every handoff easy: clear specs, quick replies, and always up for feedback.`}
              aria-label={`What was ${first} like to work with?`}
              className="ds-textarea w-full"
            />
            <p className="ds-caption mt-1 text-right tabular-nums">
              {note.length}/{MAX}
            </p>
          </div>
        </div>
      )}
    </Dialog>
  );
}

/** "Worked with": the vouches someone got, newest first. */
export function Vouches({ person, isSelf, onVouch }: { person: Person; isSelf: boolean; onVouch?: () => void }) {
  const me = useUser((s) => s.user?.id);
  const [list, setList] = useState<Vouch[] | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase.from("endorsements").select("*").eq("to_id", person.id);
      const rows = ((data as any[]) || []) as Vouch[];
      const { data: who } = rows.length ? await supabase.from("profiles").select("id, username, full_name, avatar_url").in("id", rows.map((r) => r.from_id)) : { data: [] };
      const byId = new Map(((who as any[]) || []).map((p) => [p.id, p]));
      setList(rows.map((r) => ({ ...r, from: byId.get(r.from_id) })).sort((a, b) => b.created_at.localeCompare(a.created_at)));
    };
    load();
    window.addEventListener(VOUCHES_EVENT, load);
    return () => window.removeEventListener(VOUCHES_EVENT, load);
  }, [person.id]);

  const remove = async (v: Vouch) => {
    const { error } = await createClient().from("endorsements").delete().eq("id", v.id);
    if (error) return toast.error("Couldn't remove it. Try again.");
    setList((l) => (l || []).filter((x) => x.id !== v.id));
    toast(v.to_id === me ? "Vouch removed from your profile" : "Vouch taken back");
  };

  if (list === null) return null;
  const first = (person.full_name || person.username).split(" ")[0];
  const shown = all ? list : list.slice(0, 3);
  return (
    <section id="vouches" className="border-t border-blackLighter px-5 py-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-white">
          Worked with {first}
          {list.length > 0 && <span className="ml-1.5 font-medium text-white/40">{list.length}</span>}
        </h3>
        {!isSelf && onVouch && (
          <button type="button" onClick={onVouch} className="ds-link text-sm font-medium">
            Vouch
          </button>
        )}
      </div>
      {list.length ? (
        <ul className="flex flex-col gap-3">
          {shown.map((v) => (
            <li key={v.id} className="group rounded-xl border border-blackLighter p-3">
              <div className="flex items-center gap-2.5">
                <Link href={`/profile/${v.from?.username}`} className="shrink-0">
                  <Avatar src={avatarUrl(v.from?.avatar_url)} alt="" size="sm" />
                </Link>
                <span className="min-w-0 flex-1 leading-tight">
                  <Link href={`/profile/${v.from?.username}`} className="block truncate text-sm font-semibold text-white hover:underline">
                    {v.from?.full_name || v.from?.username || "Someone"}
                  </Link>
                  {v.project_name && <span className="block truncate text-xs text-white/50">on {v.project_name}</span>}
                </span>
                {(me === v.from_id || me === v.to_id) && (
                  <button
                    type="button"
                    onClick={() => remove(v)}
                    className="ds-icon-btn ds-icon-btn-sm opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                    aria-label={me === v.from_id ? "Take back your vouch" : "Remove from your profile"}
                    title={me === v.from_id ? "Take back" : "Remove from your profile"}
                  >
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                )}
              </div>
              <p className="mt-2 text-sm leading-5 text-white/75">{v.note}</p>
            </li>
          ))}
          {list.length > 3 && (
            <button type="button" onClick={() => setAll((a) => !a)} className="ds-link self-start text-sm font-medium">
              {all ? "Show less" : `Show all ${list.length}`}
            </button>
          )}
        </ul>
      ) : (
        <p className="flex items-start gap-2 text-sm text-white/50">
          <HeartHandshake size={16} className="mt-0.5 shrink-0" />
          {isSelf ? "When teammates vouch for you, it shows here." : `No vouches yet. Built something with ${first}? Say how it went.`}
        </p>
      )}
    </section>
  );
}
