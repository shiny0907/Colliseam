// The workspace's fixed pages: Dashboard, Announcements, Project feed and Calendar. Each sits in
// the same frame as a channel (header on top, members on the right).
import { createClient } from "@/utils/supabase/server";
import { channelLinks, projectMembers, projectTasks } from "@/lib/workspace";
import ChannelFrame from "./components/ChannelFrame";
import WorkspaceDashboard from "./internal/WorkspaceDashboard";
import Announcements from "./internal/Announcements";
import TeamFeed from "./internal/TeamFeed";
import ProjectCalendar from "./internal/ProjectCalendar";

type Props = { params: Promise<{ projectname: string; tabname: string }> };

const PAGES = {
  dashboard: { name: "Dashboard", note: undefined },
  announcement: { name: "Announcements", note: "News for the whole team" },
  feed: { name: "Project feed", note: "What the team posts on Colliseam" },
  calendar: { name: "Calendar", note: "Every task with a due date" },
} as const;

export default async function WorkspacePage({ params }: Props) {
  const { projectname, tabname } = await params;
  const name = decodeURIComponent(projectname);
  const tab = decodeURIComponent(tabname).toLowerCase() as keyof typeof PAGES;
  const supabase = await createClient();
  const { data: project }: { data: any } = await supabase.from("projects").select("*").eq("name", name).maybeSingle();
  if (!project || !PAGES[tab]) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
        <p className="ds-h3">Nothing here</p>
        <p className="ds-meta">Pick a page or a channel from the list.</p>
      </div>
    );
  }
  const members = await projectMembers(project.id);
  const frame = { page: tab, name: PAGES[tab].name, note: PAGES[tab].note, members, projectId: project.id, projectName: project.name };

  if (tab === "dashboard")
    return (
      <ChannelFrame {...frame}>
        <WorkspaceDashboard project={project} members={members} />
      </ChannelFrame>
    );
  if (tab === "announcement") {
    const { data } = await supabase.from("announcements").select("id, user_id, content, created_at").eq("project_id", project.id);
    return (
      <ChannelFrame {...frame}>
        <Announcements projectId={project.id} items={(data || []) as any[]} members={members} />
      </ChannelFrame>
    );
  }
  if (tab === "feed")
    return (
      <ChannelFrame {...frame}>
        <TeamFeed projectId={project.id} feed={project.feed} members={members} />
      </ChannelFrame>
    );
  const [tasks, links] = await Promise.all([projectTasks(project.id), channelLinks(project.name, project.id)]);
  return (
    <ChannelFrame {...frame}>
      <ProjectCalendar
        tasks={tasks
          .filter((t) => t.due)
          .map((t) => ({ id: t.id, title: t.title, priority: t.priority, due: t.due!, done: t.done, column: t.column, people: t.people, href: t.channelId ? links.byId.get(t.channelId)?.href : undefined }))}
      />
    </ChannelFrame>
  );
}
