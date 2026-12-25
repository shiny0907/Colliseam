"use client";
// The bar on top of every workspace page and channel: its icon, its name, a short note on what it
// is, and that page's own buttons on the right. Always 56px tall, so switching channels never jumps.
// On a channel, people who can manage channels double-click the name or the note to change it.
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, PanelLeft, type LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { cleanChannelName } from "@/lib/channelKinds";
import { can } from "@/lib/projectRoles";
import type { Member } from "@/lib/workspace";
import InlineEdit from "@/ui/ds/InlineEdit";

export type EditableChannel = { id: number; type: string; description?: string | null };

type Props = {
  icon: LucideIcon;
  name: string;
  note?: string; // what it is; a channel with its own description shows that instead
  back?: { href: string; label: string };
  channel?: EditableChannel;
  members?: Member[];
  children?: ReactNode;
  className?: string;
};

export default function ChannelHeader({ icon: Icon, name, note, back, channel, members, children, className }: Props) {
  const router = useRouter();
  const pathname = usePathname() || "";
  const me = useUser((s) => s.user?.id);
  const editable = !!channel && can(members?.find((m) => m.id === me)?.roleInfo, "channels");
  const text = channel?.description || note;

  const save = async (row: { channel_name: string } | { description: string | null }) => {
    const { error } = await createClient().from("project_channels").update(row as any).eq("id", channel!.id);
    if (error) throw error;
  };
  const rename = async (next: string) => {
    const clean = cleanChannelName(channel!.type, next);
    await save({ channel_name: clean });
    toast.success("Channel renamed");
    // the name is part of the address: /project/<project>/<category>/<channel>
    const parts = pathname.split("/").filter(Boolean);
    parts[3] = encodeURIComponent(clean);
    router.replace(`/${parts.join("/")}/${window.location.search}`);
    router.refresh();
    return clean;
  };
  // no text, or the usual note, goes back to the usual note
  const describe = async (next: string) => {
    const own = next && next !== note ? next : null;
    await save({ description: own });
    router.refresh();
    return own || note || "";
  };

  return (
    <header className={twMerge("flex h-14 shrink-0 items-center gap-2.5 border-b border-blackLighter px-4 md:px-5", className)}>
      {/* phones: the channel list is a drawer */}
      <button type="button" onClick={() => window.dispatchEvent(new Event("colliseam:channels"))} className="ds-icon-btn ds-icon-btn-sm -ml-1.5 md:hidden" aria-label="Channels" title="Channels">
        <PanelLeft size={18} strokeWidth={1.75} />
      </button>
      {back && (
        <Link href={back.href} className="ds-icon-btn ds-icon-btn-sm -ml-1.5" aria-label={back.label} title={back.label}>
          <ArrowLeft size={18} strokeWidth={1.75} />
        </Link>
      )}
      <Icon size={18} strokeWidth={1.75} className="shrink-0 text-white/50" aria-hidden />
      <h1 className={twMerge("min-w-0 text-base font-semibold text-white", editable ? "flex" : "truncate")}>{editable ? <InlineEdit value={name} label="Channel name" onSave={rename} /> : name}</h1>
      {text && (
        <>
          <span className="hidden h-4 w-px shrink-0 bg-white/15 sm:block" aria-hidden />
          <p className={twMerge("hidden min-w-0 text-sm text-white/50", editable ? "sm:flex" : "truncate sm:block")}>
            {editable ? <InlineEdit value={text} label="Channel description" maxLength={120} allowEmpty onSave={describe} /> : text}
          </p>
        </>
      )}
      {children && <div className="ml-auto flex shrink-0 items-center gap-1">{children}</div>}
    </header>
  );
}
