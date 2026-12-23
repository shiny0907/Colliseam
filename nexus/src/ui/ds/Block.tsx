"use client";
// Blocking someone: you stop seeing each other's posts, and neither can message, invite, mention or ask to
// join the other. They aren't told. useBlock gives a menu item and the dialog that confirms it;
// BlockMenu is the "…" menu for a DM header.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Ban, UserRound } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { blockBetween, setBlocked } from "@/lib/social";
import { BLOCKS_EVENT } from "@/lib/useBlocked";
import Dialog from "@/ui/ds/Dialog";
import Menu, { type MenuItem } from "@/ui/ds/Menu";

type Person = { id: string; username: string; full_name?: string | null };

export function useBlock(person: Person, initial: "you" | "them" | null = null) {
  const router = useRouter();
  const me = useUser((s) => s.user?.id);
  const [state, setState] = useState<"you" | "them" | null>(initial);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const first = (person.full_name || person.username).split(" ")[0];

  useEffect(() => {
    if (me && me !== person.id) blockBetween(me, person.id).then(setState);
  }, [me, person.id]);

  const apply = async (block: boolean) => {
    if (!me || busy) return;
    setBusy(true);
    const { error } = await setBlocked(me, person.id, block);
    if (!error && block) {
      // a block ends following both ways
      const supabase = createClient();
      await Promise.all([
        supabase.from("user_follows").delete().eq("follower_id", me).eq("followed_id", person.id),
        supabase.from("user_follows").delete().eq("follower_id", person.id).eq("followed_id", me),
      ]);
    }
    setBusy(false);
    setAsking(false);
    if (error) return toast.error("Couldn't do that. Try again.");
    setState(block ? "you" : null);
    window.dispatchEvent(new Event(BLOCKS_EVENT));
    toast.success(block ? `You blocked ${first}` : `You unblocked ${first}`);
    router.refresh();
  };

  const item: MenuItem =
    !me || me === person.id
      ? null
      : state === "you"
        ? { label: `Unblock ${first}`, icon: Ban, onSelect: () => apply(false) }
        : { label: `Block ${first}`, icon: Ban, danger: true, onSelect: () => setAsking(true) };

  const dialog = (
    <Dialog
      open={asking}
      onClose={() => setAsking(false)}
      title={`Block ${person.full_name || person.username}?`}
      width={440}
      footer={
        <>
          <button type="button" onClick={() => setAsking(false)} className="ds-btn ds-btn-ghost">
            Cancel
          </button>
          <button type="button" onClick={() => apply(true)} disabled={busy} className="ds-btn ds-btn-danger">
            Block
          </button>
        </>
      }
    >
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-6 text-white/75">
        <li>You won&apos;t see each other&apos;s posts and replies.</li>
        <li>Neither of you can message, mention or invite the other, or ask to join the other&apos;s projects.</li>
        <li>You stop following each other.</li>
        <li>{first} isn&apos;t told. You can unblock them any time in Settings &gt; Privacy.</li>
      </ul>
    </Dialog>
  );

  return { state, item, dialog, unblock: () => apply(false) };
}

/** The "…" menu in a direct message's header: their profile, and block or unblock. */
export function BlockMenu({ person }: { person: Person }) {
  const { item, dialog } = useBlock(person);
  return (
    <>
      <Menu label="Chat options" items={[{ label: "View profile", icon: UserRound, href: `/profile/${person.username}` }, "separator", item]} />
      {dialog}
    </>
  );
}
