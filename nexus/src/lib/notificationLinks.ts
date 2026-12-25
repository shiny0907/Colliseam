"use client";
// Where each notification goes when you click it, and the join requests behind "asked to join" ones.
// A notification may carry its own link (action_url). The rest say what they're about (entity_type + entity_id):
// a post, a project or a task. If there's nothing to open, it goes to the person who caused it.
import { createClient } from "@/utils/supabase/client";
import type { Notification } from "@/lib/types/notifications";
import type { JoinRequest } from "@/lib/joinRequests";

export type NoteRequest = { project: { id: number; name: string }; request: JoinRequest };
export type NoteTargets = { links: Record<number, string>; requests: Record<number, NoteRequest> };

const enc = encodeURIComponent;
const uniq = (a: any[]) => [...new Set(a.filter((x) => x !== null && x !== undefined && x !== ""))];

export async function notificationTargets(list: Notification[]): Promise<NoteTargets> {
  const supabase = createClient();
  const rows = async (table: string, column: string, ids: any[]) =>
    ids.length ? (((await (supabase as any).from(table).select("*").in(column, ids)).data as any[]) || []) : [];
  const about = (type: string) => list.filter((n: any) => n.entity_type === type && n.entity_id);
  const ids = (type: string) => uniq(about(type).map((n) => n.entity_id));
  const asks = list.filter((n) => (n.type as string) === "project_request");

  const [projects, tasks, comments, people, requests] = await Promise.all([
    rows("projects", "id", ids("project").map(Number)),
    rows("kanban_task", "id", ids("task").map(Number)),
    rows("comments", "id", ids("comment")),
    rows("profiles", "id", uniq(list.map((n) => n.creator_id))),
    rows("project_questionaire_responses", "user_id", uniq(asks.map((n) => n.creator_id))),
  ]);
  // a task opens on its board, which is a channel
  const boards = await rows("kanban_board", "id", uniq(tasks.map((t) => t.board_id)));
  const channels = await rows("project_channels", "id", uniq(boards.map((b) => b.channel_id)));
  const categories = await rows("project_categories", "id", uniq(channels.map((c) => c.channel_parent)));
  const by = (arr: any[], id: unknown) => arr.find((x) => String(x.id) === String(id));

  const taskLink = (id: unknown) => {
    const task = by(tasks, id);
    const ch = task && by(channels, by(boards, task.board_id)?.channel_id);
    if (!ch) return "";
    return `/project/${enc(ch.project_name)}/${enc(by(categories, ch.channel_parent)?.category_name || "General")}/${enc(ch.channel_name)}/?type=${enc(ch.channel_type)}&id=${btoa(String(ch.id))}&task=${task.id}`;
  };

  const out: NoteTargets = { links: {}, requests: {} };
  for (const n of list as any[]) {
    const project = n.entity_type === "project" ? by(projects, n.entity_id) : null;
    const username = n.metadata?.username || by(people, n.creator_id)?.username;
    const post = n.entity_type === "post" ? n.entity_id : n.entity_type === "comment" ? by(comments, n.entity_id)?.post_id : null;
    const link =
      n.action_url ||
      (post && `/post/${enc(post)}${n.type === "reply" ? "#replies" : ""}`) ||
      (n.entity_type === "task" && taskLink(n.entity_id)) ||
      (project && `/project/${enc(project.name)}${n.type === "project_request" ? "/requests" : ""}`) ||
      (username && `/profile/${enc(username)}`);
    if (link) out.links[n.id] = link;

    if (n.type === "project_request" && project) {
      const request = requests
        .filter((r) => String(r.project_id) === String(project.id) && r.user_id === n.creator_id)
        .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
      if (request) out.requests[n.id] = { project: { id: project.id, name: project.name }, request: { ...request, answers: request.answers || [], person: by(people, n.creator_id) } };
    }
  }
  return out;
}

/** The bell's number is counted elsewhere: call this after reading or dismissing so it counts again. */
export const notificationsChanged = () => window.dispatchEvent(new Event("colliseam:notifications"));
