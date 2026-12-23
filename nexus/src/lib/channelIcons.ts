// One icon per kind of channel, and for the workspace's fixed pages, so the sidebar, the channel
// headers and the New channel dialog always agree. All from lucide, drawn at strokeWidth 1.75.
import { CalendarDays, Hash, LayoutGrid, Megaphone, MessagesSquare, Newspaper, SquareKanban, StickyNote, type LucideIcon } from "lucide-react";
import type { ChannelKind } from "./channelKinds";

export const KIND_ICON: Record<ChannelKind, LucideIcon> = { chat: Hash, discussion: MessagesSquare, kanban: SquareKanban, sticky: StickyNote, other: Hash };

export const PAGE_ICON = { dashboard: LayoutGrid, announcements: Megaphone, feed: Newspaper, calendar: CalendarDays } satisfies Record<string, LucideIcon>;
