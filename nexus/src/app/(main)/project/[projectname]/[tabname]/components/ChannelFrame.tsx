"use client";
// The frame around a channel: the header on top, the channel's own content, and the side panel
// (Members, and Links when there are any). Server pages pass their content in as children.
import { useState, type ReactNode } from "react";
import { Link2 } from "lucide-react";
import { AvatarStack, avatarUrl, EmptyState } from "@/ui/ds";
import { KIND_ICON, PAGE_ICON } from "@/lib/channelIcons";
import type { ChannelKind } from "@/lib/channelKinds";
import type { Member } from "@/lib/workspace";
import ChannelHeader, { type EditableChannel } from "./ChannelHeader";
import MemberList from "./MemberList";
import SidePanel, { SidePanelButton, useSidePanel } from "./SidePanel";

export type SharedLink = { url: string; by?: string | null; at?: string | null };

const NOTE: Record<ChannelKind, string> = { chat: "Chat", discussion: "Discussion", kanban: "Task board", sticky: "Sticky notes", other: "Channel" };

export default function ChannelFrame({
  kind = "other",
  page,
  name,
  note,
  channel,
  members,
  projectId,
  projectName,
  links,
  actions,
  back,
  children,
}: {
  kind?: ChannelKind;
  page?: keyof typeof PAGE_ICON; // a fixed workspace page (Dashboard, Calendar…) instead of a channel
  name: string;
  note?: string;
  channel?: EditableChannel; // lets people who manage channels edit the name and description in the header
  members: Member[];
  projectId: number;
  projectName: string;
  links?: SharedLink[];
  actions?: ReactNode;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  const panel = useSidePanel();
  const [tab, setTab] = useState<"Members" | "Links">("Members");
  const tabs: { label: "Members" | "Links"; content: ReactNode }[] = [{ label: "Members", content: <MemberList members={members} projectId={projectId} projectName={projectName} /> }];
  if (links)
    tabs.push({
      label: "Links",
      content: links.length ? (
        <div className="flex flex-col gap-1">
          {links.map((l, i) => (
            <a key={i} href={l.url} target="_blank" rel="noreferrer" className="group flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-blackLight">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-blackLight text-white/60 group-hover:bg-blackLighter">
                <Link2 size={16} strokeWidth={1.75} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-semibold text-[#8FB4FF] group-hover:underline">{l.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
                {l.by && <span className="truncate text-xs text-white/50">Shared by {l.by}</span>}
              </span>
            </a>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Link2 size={20} strokeWidth={1.75} />} title="No links yet" body="Links shared here show up in this list." />
      ),
    });

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ChannelHeader icon={page ? PAGE_ICON[page] : KIND_ICON[kind]} name={name} note={page ? note : (note ?? NOTE[kind])} back={back} channel={channel} members={members}>
        {actions}
        <button type="button" onClick={() => (panel.toggle(true), setTab("Members"))} className="mr-1 hidden rounded-full lg:block" aria-label={`${members.length} members`} title="Members">
          <AvatarStack people={members.map((m) => ({ src: avatarUrl(m.avatar_url), alt: m.full_name || m.username }))} max={4} size="xs" />
        </button>
        <SidePanelButton open={panel.open} onClick={() => panel.toggle()} />
      </ChannelHeader>
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        <SidePanel open={panel.open} tabs={tabs} tab={tab} onTab={setTab} />
      </div>
    </div>
  );
}
