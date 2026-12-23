"use client";
// The project workspace's sidebar: the project (with its menu), the fixed pages (Dashboard, Announcements,
// Feed, Calendar), then categories of channels. Owners, admins and moderators can add channels and
// categories, and rename or delete categories.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { can, canOpenSettings, roleOf } from "@/lib/projectRoles";
import { ChevronDown, Flag, Inbox, Link2, LogOut, Pencil, Plus, Trash2, ExternalLink, UserPlus, FolderPlus, Settings } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { useUnreadChannelMessages } from "@/hooks/useUnreadChannelMessages";
import { createChannel } from "@/lib/api/channels";
import { CHANNEL_KINDS, channelKind, type ChannelKind } from "@/lib/channelKinds";
import Menu from "@/ui/ds/Menu";
import Dialog from "@/ui/ds/Dialog";
import Select from "@/ui/ds/Select";
import { ProjectIcon } from "@/ui/ds/SearchBox";
import { KIND_ICON, PAGE_ICON } from "@/lib/channelIcons";
import InviteDialog from "./InviteDialog";

interface Category {
  id: string;
  category_name: string;
  project_id: string;
}
interface Channel {
  id: string;
  channel_name: string;
  channel_type: string;
  channel_parent?: string | number;
  project_categories?: Category;
}
interface ProjectInfo {
  id: string;
  name: string;
  owner?: string;
  avatar_url?: string | null;
}
interface StaticLink {
  name: string;
  url: string;
  icon: any;
  key: string;
}
interface Props {
  projectInfo: ProjectInfo;
  categoriesInfo: Category[];
  channelsInfo: Channel[];
  userRole: string;
  userCustomRole?: string | null;
  staticLinks: StaticLink[];
  loaded?: boolean;
  icons?: any;
  discussionsInfo?: any[];
}

const LABELS: Record<string, string> = { dashboard: "Dashboard", announcement: "Announcements", feed: "Project feed", calendar: "Calendar" };

const idFor = (_category: Category, c: Channel) => btoa(String(c.id));
const channelHref = (project: string, category: Category, c: Channel) =>
  `/project/${encodeURIComponent(project)}/${encodeURIComponent(category.category_name)}/${encodeURIComponent(c.channel_name)}/?type=${encodeURIComponent(c.channel_type)}&id=${idFor(category, c)}`;

function ChannelRow({ channel, category, project, active, canManage, onRename, onDelete }: { channel: Channel; category: Category; project: string; active: boolean; canManage: boolean; onRename: () => void; onDelete: () => void }) {
  const unread = useUnreadChannelMessages(String(channel.id));
  const [menu, setMenu] = useState(false);
  const Icon = KIND_ICON[channelKind(channel.channel_type)];
  const copy = () => {
    navigator.clipboard?.writeText(location.origin + channelHref(project, category, channel));
    toast.success("Link copied");
  };
  return (
    <div data-menu-host className="group/row relative">
    <Link
      href={channelHref(project, category, channel)}
      aria-current={active ? "page" : undefined}
      className={twMerge(
        "group flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[15px] font-medium transition-colors",
        active ? "bg-blackLight text-white" : unread ? "text-white hover:bg-blackLight" : "text-white/65 hover:bg-blackLight hover:text-white",
      )}
    >
      <Icon size={18} strokeWidth={1.75} className={twMerge("shrink-0", active || unread ? "text-white" : "text-white/55 group-hover:text-white")} aria-hidden />
      <span className={twMerge("min-w-0 flex-1 truncate", unread > 0 && "font-semibold")}>{channel.channel_name}</span>
      {unread > 0 && <span className={twMerge("ds-badge", "group-hover/row:invisible", menu && "invisible")}>{unread > 99 ? "99+" : unread}</span>}
    </Link>
      <span className={twMerge("absolute right-1 top-1/2 -translate-y-1/2 transition-opacity focus-within:opacity-100 group-hover/row:opacity-100", menu ? "opacity-100" : "opacity-0")}>
        <Menu
          label={`${channel.channel_name} options`}
          width={200}
          triggerClassName="size-7"
          onOpenChange={setMenu}
          items={[
            { label: "Copy link", icon: Link2, onSelect: copy },
            canManage && "separator",
            canManage && { label: "Rename channel", icon: Pencil, onSelect: onRename },
            canManage && { label: "Delete channel", icon: Trash2, danger: true, onSelect: onDelete },
          ]}
        />
      </span>
    </div>
  );
}

export default function ProjectLeftPanelClient({ projectInfo, categoriesInfo, channelsInfo, userRole, userCustomRole, staticLinks }: Props) {
  const router = useRouter();
  const pathname = usePathname() || "";
  const search = useSearchParams();
  const { user } = useUser();
  const project = projectInfo?.name || "";
  // what your role lets you do here (lib/projectRoles): custom roles can manage channels, review requests...
  const mine = roleOf(projectInfo, { role: userRole, custom_role: userCustomRole });
  const canManage = can(mine, "channels");
  const canReview = can(mine, "requests");
  const tab = decodeURIComponent(pathname.split("/")[3] || "").toLowerCase();
  // a discussion thread names its channel in c (its id is the thread's chat)
  const activeId = search?.get("c") || search?.get("id") || "";

  // collapsed categories are remembered per project in this browser
  const storeKey = `colliseam:collapsed:${projectInfo?.id}`;
  const [collapsed, setCollapsed] = useState<string[]>([]);
  useEffect(() => {
    try {
      setCollapsed(JSON.parse(localStorage.getItem(storeKey) || "[]"));
    } catch {}
  }, [storeKey]);
  const toggle = (id: string) =>
    setCollapsed((c) => {
      const next = c.includes(id) ? c.filter((x) => x !== id) : [...c, id];
      localStorage.setItem(storeKey, JSON.stringify(next));
      return next;
    });

  const [requests, setRequests] = useState(0);
  useEffect(() => {
    if (!canReview || !projectInfo?.id) return;
    createClient()
      .from("project_questionaire_responses")
      .select("id")
      .eq("project_id", Number(projectInfo.id))
      .eq("status", "pending")
      .then(({ data }) => setRequests((data || []).length));
  }, [canReview, projectInfo?.id]);

  const byCategory = useMemo(() => {
    const m = new Map<string, Channel[]>();
    channelsInfo?.forEach((c) => {
      const key = String(c.project_categories?.id ?? c.channel_parent ?? "");
      m.set(key, [...(m.get(key) || []), c]);
    });
    return m;
  }, [channelsInfo]);

  // dialogs
  const [newChannel, setNewChannel] = useState<string | null>(null); // category id
  const [newCategory, setNewCategory] = useState(false);
  const [renaming, setRenaming] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [renamingChannel, setRenamingChannel] = useState<{ c: Channel; cat: Category } | null>(null);
  const [deletingChannel, setDeletingChannel] = useState<{ c: Channel; cat: Category } | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);
  const [confirmName, setConfirmName] = useState("");

  const copyInvite = () => {
    navigator.clipboard?.writeText(`${location.origin}/project/${encodeURIComponent(project)}`);
    toast.success("Link copied. Anyone with it can ask to join.");
  };

  const leave = async () => {
    if (!user) return;
    await createClient().from("project_members").delete().eq("project_id", Number(projectInfo.id)).eq("user_id", user.id);
    toast(`You left ${project}`);
    router.push("/home");
    router.refresh();
  };

  const items = [
    { label: "Project page", icon: ExternalLink, href: `/project/${encodeURIComponent(project)}` },
    { label: "Invite people", icon: UserPlus, onSelect: () => setInviting(true) },
    { label: "Copy invite link", icon: Link2, onSelect: copyInvite },
    canReview && { label: "Requests to join", icon: Inbox, href: `/project/${encodeURIComponent(project)}/requests`, hint: requests ? `${requests} waiting` : undefined },
    canOpenSettings(mine) && { label: "Project settings", icon: Settings, href: `/project/${encodeURIComponent(project)}/settings` },
    canManage && "separator",
    canManage && { label: "New channel", icon: Plus, onSelect: () => setNewChannel(String(categoriesInfo?.[0]?.id ?? "")) },
    canManage && { label: "New category", icon: FolderPlus, onSelect: () => setNewCategory(true) },
    "separator",
    userRole !== "owner" && { label: "Leave project", icon: LogOut, danger: true, onSelect: () => setLeaving(true) },
    userRole !== "owner" && { label: "Report project", icon: Flag, danger: true, onSelect: () => toast.success("Thanks for reporting. We'll take a look.") },
    userRole === "owner" && { label: "Delete project", icon: Trash2, danger: true, onSelect: () => (setConfirmName(""), setDeletingProject(true)) },
  ] as any[];

  const renameChannel = async (name: string) => {
    const { c, cat } = renamingChannel!;
    const clean = channelKind(c.channel_type) === "chat" ? name.toLowerCase().replace(/\s+/g, "-") : name;
    const { error } = await createClient().from("project_channels").update({ channel_name: clean } as any).eq("id", Number(c.id));
    if (error) throw error;
    toast.success("Channel renamed");
    if (activeId === idFor(cat, c)) router.replace(channelHref(project, cat, { ...c, channel_name: clean }));
    router.refresh();
  };
  const deleteChannel = async () => {
    const { c, cat } = deletingChannel!;
    setDeletingChannel(null);
    const { error } = await createClient().from("project_channels").delete().eq("id", Number(c.id));
    if (error) return toast.error("Couldn't delete the channel");
    toast(`Deleted ${c.channel_name}`);
    if (activeId === idFor(cat, c)) router.push(`/project/${encodeURIComponent(project)}/dashboard`);
    router.refresh();
  };
  const deleteProject = async () => {
    const { error } = await createClient().from("projects").delete().eq("id", Number(projectInfo.id));
    if (error) return toast.error("Couldn't delete the project");
    setDeletingProject(false);
    toast(`Deleted ${project}`);
    router.push("/home");
    router.refresh();
  };

  const deletingCount = (byCategory.get(String(deleting?.id)) || []).length;

  return (
    <>
      <aside className="flex h-full w-64 flex-col border-r border-blackLighter bg-black text-white">
        {/* project */}
        <div data-menu-host className="flex h-16 shrink-0 items-center gap-2.5 border-b border-blackLighter pl-4 pr-2.5">
          <Link href={`/project/${encodeURIComponent(project)}`} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-1 transition-opacity hover:opacity-80" title="Project page">
            <ProjectIcon project={projectInfo} size="size-8" />
            <span className="truncate text-[17px] font-bold">{project}</span>
          </Link>
          <Menu label="Project options" items={items} width={240} />
        </div>

        <nav className="scroll flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-3">
          {/* fixed pages */}
          <div className="flex flex-col gap-0.5">
            {staticLinks?.map((link) => {
              const active = tab === link.url.toLowerCase();
              return (
                <Link
                  key={link.key}
                  href={`/project/${encodeURIComponent(project)}/${link.url}`}
                  aria-current={active ? "page" : undefined}
                  className={twMerge(
                    "group flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[15px] font-medium transition-colors",
                    active ? "bg-blackLight text-white" : "text-white/65 hover:bg-blackLight hover:text-white",
                  )}
                >
                  {(() => {
                    const Icon = PAGE_ICON[link.key as keyof typeof PAGE_ICON] || PAGE_ICON.dashboard;
                    return <Icon size={18} strokeWidth={1.75} className={twMerge("shrink-0", active ? "text-white" : "text-white/55 group-hover:text-white")} aria-hidden />;
                  })()}
                  <span>{LABELS[link.key] || link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* categories */}
          {categoriesInfo?.map((category) => {
            const channels = byCategory.get(String(category.id)) || [];
            const closed = collapsed.includes(String(category.id));
            return (
              <div key={category.id} className="flex flex-col gap-0.5">
                <div data-menu-host className="group/cat flex h-7 items-center gap-1 pl-1 pr-0.5">
                  <button
                    type="button"
                    onClick={() => toggle(String(category.id))}
                    aria-expanded={!closed}
                    className="flex min-w-0 flex-1 items-center gap-1 text-xs font-semibold uppercase tracking-[0.06em] text-white/45 transition-colors hover:text-white/80"
                  >
                    <ChevronDown size={14} className={twMerge("shrink-0 transition-transform", closed && "-rotate-90")} />
                    <span className="truncate">{category.category_name}</span>
                  </button>
                  {canManage && (
                    <span className="flex items-center opacity-60 transition-opacity focus-within:opacity-100 group-hover/cat:opacity-100">
                      <button type="button" onClick={() => setNewChannel(String(category.id))} className="ds-icon-btn size-7" aria-label={`New channel in ${category.category_name}`} title="New channel">
                        <Plus size={15} />
                      </button>
                      <Menu
                        label={`${category.category_name} options`}
                        width={200}
                        triggerClassName="size-7"
                        items={[
                          { label: "New channel", icon: Plus, onSelect: () => setNewChannel(String(category.id)) },
                          { label: "Rename category", icon: Pencil, onSelect: () => setRenaming(category) },
                          "separator",
                          { label: "Delete category", icon: Trash2, danger: true, onSelect: () => setDeleting(category) },
                        ]}
                      />
                    </span>
                  )}
                </div>
                {!closed &&
                  (channels.length ? (
                    channels.map((c) => (
                      <ChannelRow
                        key={c.id}
                        channel={c}
                        category={category}
                        project={project}
                        active={activeId === idFor(category, c)}
                        canManage={canManage}
                        onRename={() => setRenamingChannel({ c, cat: category })}
                        onDelete={() => setDeletingChannel({ c, cat: category })}
                      />
                    ))
                  ) : canManage ? (
                    <button type="button" onClick={() => setNewChannel(String(category.id))} className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-white/40 transition-colors hover:bg-blackLight hover:text-white/70">
                      <Plus size={16} /> Add a channel
                    </button>
                  ) : (
                    <p className="px-2.5 py-1.5 text-sm text-white/35">No channels yet</p>
                  ))}
              </div>
            );
          })}

          {canManage && (
            <button type="button" onClick={() => setNewCategory(true)} className="flex h-9 shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-white/45 transition-colors hover:bg-blackLight hover:text-white">
              <Plus size={16} /> New category
            </button>
          )}
        </nav>
      </aside>

      <NewChannelDialog
        open={newChannel !== null}
        onClose={() => setNewChannel(null)}
        categories={categoriesInfo || []}
        initialCategory={newChannel || ""}
        projectId={Number(projectInfo?.id)}
        onCreated={(c, cat) => {
          router.refresh();
          router.push(channelHref(project, cat, c));
        }}
      />
      <NameDialog
        open={newCategory}
        onClose={() => setNewCategory(false)}
        title="New category"
        label="Category name"
        placeholder="e.g. Design, Development, Marketing"
        submit="Create category"
        onSubmit={async (name) => {
          const res = await fetch("/api/projects/categories", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ categoryName: name, projectID: Number(projectInfo.id), projectName: project }),
          });
          if (!res.ok) throw new Error();
          toast.success(`Added ${name}`);
          router.refresh();
        }}
      />
      <NameDialog
        open={!!renaming}
        onClose={() => setRenaming(null)}
        title="Rename category"
        label="Category name"
        initial={renaming?.category_name}
        submit="Save"
        onSubmit={async (name) => {
          const { error } = await createClient().from("project_categories").update({ category_name: name } as any).eq("id", Number(renaming!.id));
          if (error) throw error;
          toast.success("Category renamed");
          router.refresh();
        }}
      />
      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.category_name}?`}
        footer={
          <>
            <button type="button" onClick={() => setDeleting(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button
              type="button"
              className="ds-btn ds-btn-danger"
              onClick={async () => {
                const cat = deleting!;
                const supabase = createClient();
                await supabase.from("project_channels").delete().eq("channel_parent", Number(cat.id));
                await supabase.from("project_categories").delete().eq("id", Number(cat.id));
                setDeleting(null);
                toast(`Deleted ${cat.category_name}`);
                router.push(`/project/${encodeURIComponent(project)}/dashboard`);
                router.refresh();
              }}
            >
              Delete
            </button>
          </>
        }
      >
        {deletingCount
          ? `Its ${deletingCount} ${deletingCount === 1 ? "channel" : "channels"} and everything in them will be deleted for everyone. This can't be undone.`
          : "This can't be undone."}
      </Dialog>
      <Dialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title={`Leave ${project}?`}
        footer={
          <>
            <button type="button" onClick={() => setLeaving(false)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={leave} className="ds-btn ds-btn-danger">
              Leave
            </button>
          </>
        }
      >
        You&apos;ll lose access to its channels, tasks and files. To come back, you&apos;ll need to ask again.
      </Dialog>
      <InviteDialog open={inviting} onClose={() => setInviting(false)} projectId={Number(projectInfo?.id)} project={project} />
      <NameDialog open={!!renamingChannel} onClose={() => setRenamingChannel(null)} title="Rename channel" label="Channel name" initial={renamingChannel?.c.channel_name} submit="Save" onSubmit={renameChannel} />
      <Dialog
        open={!!deletingChannel}
        onClose={() => setDeletingChannel(null)}
        title={`Delete ${deletingChannel?.c.channel_name}?`}
        footer={
          <>
            <button type="button" onClick={() => setDeletingChannel(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={deleteChannel} className="ds-btn ds-btn-danger">
              Delete
            </button>
          </>
        }
      >
        Everything in it is deleted for everyone. This can&apos;t be undone.
      </Dialog>
      <Dialog
        open={deletingProject}
        onClose={() => setDeletingProject(false)}
        title={`Delete ${project}?`}
        footer={
          <>
            <button type="button" onClick={() => setDeletingProject(false)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={deleteProject} disabled={confirmName.trim() !== project} className="ds-btn ds-btn-danger">
              Delete project
            </button>
          </>
        }
      >
        <p className="ds-meta">Every channel, task, note and file goes with it, for the whole team. This can&apos;t be undone.</p>
        <label className="mt-4 block pb-2">
          <span className="mb-2 block text-sm font-semibold text-white">Type {project} to confirm</span>
          <input value={confirmName} onChange={(e) => setConfirmName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && confirmName.trim() === project && deleteProject()} placeholder={project} className="ds-input" />
        </label>
      </Dialog>
    </>
  );
}

// a dialog with one text field: new category, rename
function NameDialog({ open, onClose, title, label, placeholder, initial = "", submit, onSubmit }: { open: boolean; onClose: () => void; title: string; label: string; placeholder?: string; initial?: string; submit: string; onSubmit: (name: string) => Promise<void> }) {
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) setName(initial);
  }, [open, initial]);
  const go = async () => {
    const n = name.trim();
    if (!n || busy || n === initial) return;
    setBusy(true);
    try {
      await onSubmit(n);
      onClose();
    } catch {
      toast.error("That didn't work. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary">
            Cancel
          </button>
          <button type="button" onClick={go} disabled={!name.trim() || busy || name.trim() === initial} className="ds-btn ds-btn-primary">
            {busy ? "Saving…" : submit}
          </button>
        </>
      }
    >
      <label className="block pb-2">
        <span className="mb-2 block text-sm font-semibold text-white">{label}</span>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} onKeyDown={(e) => e.key === "Enter" && go()} placeholder={placeholder} className="ds-input" />
      </label>
    </Dialog>
  );
}

function NewChannelDialog({ open, onClose, categories, initialCategory, projectId, onCreated }: { open: boolean; onClose: () => void; categories: Category[]; initialCategory: string; projectId: number; onCreated: (c: Channel, cat: Category) => void }) {
  const { user } = useUser();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<(typeof CHANNEL_KINDS)[number]["kind"]>("chat");
  const [category, setCategory] = useState(initialCategory);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    setName("");
    setKind("chat");
    setCategory(initialCategory || String(categories[0]?.id || ""));
  }, [open, initialCategory, categories]);

  const meta = CHANNEL_KINDS.find((k) => k.kind === kind)!;
  // chat channels read best as lowercase-with-dashes, like "design-feedback"
  const finalName = kind === "chat" ? name.trim().toLowerCase().replace(/\s+/g, "-") : name.trim();

  const go = async () => {
    if (!finalName || !category || busy) return;
    setBusy(true);
    const { channel, channelError } = await createChannel({ projectID: projectId, channelName: finalName, channelType: meta.type, categoryID: Number(category), user_id: user?.id || "" });
    setBusy(false);
    if (channelError || !channel) return toast.error("Couldn't make the channel. Try again.");
    toast.success(`Made ${finalName}`);
    onClose();
    onCreated(channel as any, categories.find((c) => String(c.id) === category)!);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New channel"
      width={520}
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary">
            Cancel
          </button>
          <button type="button" onClick={go} disabled={!finalName || busy} className="ds-btn ds-btn-primary">
            {busy ? "Making…" : "Make channel"}
          </button>
        </>
      }
    >
      <fieldset className="mb-4">
        <legend className="mb-2 text-sm font-semibold text-white">What kind?</legend>
        <div role="radiogroup" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {CHANNEL_KINDS.map((k) => {
            const Icon = KIND_ICON[k.kind];
            const on = kind === k.kind;
            return (
              <label
                key={k.kind}
                className={twMerge(
                  "flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/60",
                  on ? "border-[#4178E6]/60 bg-[#4178E6]/10" : "border-blackLighter hover:border-white/20 hover:bg-blackLight",
                )}
              >
                <input type="radio" name="channel-kind" checked={on} onChange={() => setKind(k.kind)} className="sr-only" />
                <Icon size={18} strokeWidth={1.75} className={twMerge("mt-0.5 shrink-0", on ? "text-[#8FB4FF]" : "text-white/50")} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-white">{k.label}</span>
                  <span className="block text-xs leading-4 text-white/50">{k.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <label className="mb-4 block">
        <span className="mb-2 block text-sm font-semibold text-white">Name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 40))}
          onKeyDown={(e) => e.key === "Enter" && go()}
          placeholder={kind === "chat" ? "e.g. design-feedback" : kind === "kanban" ? "e.g. Sprint board" : kind === "sticky" ? "e.g. Moodboard" : "e.g. Ideas"}
          className="ds-input"
        />
        {kind === "chat" && name.trim() && finalName !== name.trim() && <span className="mt-1.5 block text-xs text-white/40">It&apos;ll show as {finalName}</span>}
      </label>
      {categories.length > 1 && (
        <div className="mb-2">
          <span className="mb-2 block text-sm font-semibold text-white">Category</span>
          <Select value={category} onChange={setCategory} label="Category" options={categories.map((c) => ({ value: String(c.id), label: c.category_name }))} />
        </div>
      )}
    </Dialog>
  );
}
