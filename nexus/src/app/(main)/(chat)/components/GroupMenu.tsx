"use client";
// The … in a group chat's header: rename the group, add people, or leave it.
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, LogOut, Pencil, Search, UserPlus } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { allowed, readPrefs } from "@/lib/prefs";
import { avatarUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import Menu from "@/ui/ds/Menu";

type Person = { id: string; username: string; full_name: string | null; avatar_url: string | null; settings?: unknown };
const first = (p: Person) => (p.full_name || p.username).split(" ")[0];

export default function GroupMenu({ chatId, name, memberIds }: { chatId: number; name: string | null; memberIds: string[] }) {
  const router = useRouter();
  const me = useUser((s) => s.user);
  const [dialog, setDialog] = useState<"rename" | "add" | "leave" | null>(null);
  const [value, setValue] = useState(name || "");
  const [people, setPeople] = useState<Person[]>([]);
  const [fans, setFans] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (dialog !== "add" || !me?.id) return;
    setQ("");
    setPicked(new Set());
    const supabase = createClient();
    Promise.all([
      supabase.from("profiles").select("id, username, full_name, avatar_url, settings").order("username").limit(300),
      supabase.from("user_follows").select("follower_id").eq("followed_id", me.id),
    ]).then(([{ data: p }, { data: f }]) => {
      setPeople(((p as Person[]) || []).filter((x) => x.id !== me.id && !memberIds.includes(x.id)));
      setFans(new Set(((f as any[]) || []).map((r) => r.follower_id)));
    });
  }, [dialog, me?.id, memberIds]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase().replace(/^@/, "");
    return people.filter((p) => !t || p.username.toLowerCase().includes(t) || (p.full_name || "").toLowerCase().includes(t)).slice(0, 40);
  }, [people, q]);

  const rename = async () => {
    if (busy) return;
    setBusy(true);
    const { error } = await createClient().from("chats").update({ name: value.trim().slice(0, 50) || null } as any).eq("id", chatId);
    setBusy(false);
    if (error) return toast.error("Couldn't rename the group");
    setDialog(null);
    toast.success(value.trim() ? `Renamed to ${value.trim()}` : "Group name removed");
    router.refresh();
    window.dispatchEvent(new Event("colliseam:chats")); // the chat list on the left
  };

  const add = async () => {
    if (busy || !picked.size) return;
    if (memberIds.length + 1 + picked.size > 20) return toast.error("A group can have up to 20 people");
    setBusy(true);
    const { error } = await createClient()
      .from("chat_participants")
      .insert([...picked].map((user_id) => ({ chat_id: chatId, user_id, chat_type: "group" })) as any);
    setBusy(false);
    if (error) return toast.error("Couldn't add them");
    const names = people.filter((p) => picked.has(p.id)).map(first);
    setDialog(null);
    toast.success(`Added ${names.length > 2 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : names.join(" and ")}`);
    router.refresh();
    window.dispatchEvent(new Event("colliseam:chats")); // the chat list on the left
  };

  const leave = async () => {
    if (busy || !me?.id) return;
    setBusy(true);
    const { error } = await createClient().from("chat_participants").delete().eq("chat_id", chatId).eq("user_id", me.id);
    setBusy(false);
    if (error) return toast.error("Couldn't leave the group");
    setDialog(null);
    toast(`You left ${name || "the group"}`);
    router.push("/messages");
    router.refresh();
    window.dispatchEvent(new Event("colliseam:chats")); // the chat list on the left
  };

  const cancel = (
    <button type="button" onClick={() => setDialog(null)} className="ds-btn ds-btn-tertiary">
      Cancel
    </button>
  );

  return (
    <>
      <Menu
        label="Group options"
        context={false}
        items={[
          { label: "Rename group", icon: Pencil, onSelect: () => (setValue(name || ""), setDialog("rename")) },
          { label: "Add people", icon: UserPlus, onSelect: () => setDialog("add") },
          "separator",
          { label: "Leave group", icon: LogOut, danger: true, onSelect: () => setDialog("leave") },
        ]}
      />

      <Dialog
        open={dialog === "rename"}
        onClose={() => setDialog(null)}
        title="Rename group"
        footer={
          <>
            {cancel}
            <button type="button" onClick={rename} disabled={busy || value.trim() === (name || "")} className="ds-btn ds-btn-primary disabled:opacity-40">
              Save
            </button>
          </>
        }
      >
        <label className="block pb-1">
          <span className="mb-2 block text-sm font-semibold text-white">Group name</span>
          <input value={value} onChange={(e) => setValue(e.target.value.slice(0, 50))} onKeyDown={(e) => e.key === "Enter" && rename()} placeholder="Design crew" className="ds-input" />
          <span className="ds-caption mt-2 block">Everyone in the group sees the new name. Leave it empty to show everyone&apos;s names.</span>
        </label>
      </Dialog>

      <Dialog
        open={dialog === "add"}
        onClose={() => setDialog(null)}
        title="Add people"
        width={440}
        footer={
          <>
            {cancel}
            <button type="button" onClick={add} disabled={busy || !picked.size} className="ds-btn ds-btn-primary disabled:opacity-40">
              {picked.size ? `Add ${picked.size}` : "Add"}
            </button>
          </>
        }
      >
        <label className="ds-search mb-2">
          <Search className="size-4 shrink-0" strokeWidth={1.75} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people" aria-label="Search people" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        <ul className="scroll -mx-2 max-h-72 overflow-y-auto">
          {shown.map((p) => {
            const off = !allowed(readPrefs(p.settings).messages, fans.has(p.id));
            const on = picked.has(p.id);
            return (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={off}
                  onClick={() =>
                    setPicked((s) => {
                      const n = new Set(s);
                      on ? n.delete(p.id) : n.add(p.id);
                      return n;
                    })
                  }
                  className={`ds-row w-full text-left disabled:cursor-not-allowed ${off ? "opacity-50" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={avatarUrl(p.avatar_url)} alt="" className="size-9 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">{p.full_name || p.username}</span>
                    <span className="block truncate text-[13px] text-white/55">{off ? "Not taking messages from you" : `@${p.username}`}</span>
                  </span>
                  {!off && (
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] ${on ? "border-primary bg-primary" : "border-white/30"}`} aria-hidden>
                      {on && <Check className="size-3 text-white" strokeWidth={3} />}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
          {!shown.length && <li className="ds-meta px-3 py-6 text-center">{q ? `No one matches "${q}"` : "Everyone you can add is already here"}</li>}
        </ul>
      </Dialog>

      <Dialog
        open={dialog === "leave"}
        onClose={() => setDialog(null)}
        title={`Leave ${name || "this group"}?`}
        footer={
          <>
            {cancel}
            <button type="button" onClick={leave} disabled={busy} className="ds-btn ds-btn-danger">
              Leave group
            </button>
          </>
        }
      >
        You won&apos;t get its messages anymore. Someone in the group can add you back.
      </Dialog>
    </>
  );
}
