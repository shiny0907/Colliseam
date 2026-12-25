"use client";
// The task board: columns of task cards. Drag a card to move it (between columns or up and down),
// add a task from a column (one window with every field, set to that column), and open a card to set its status, priority, due date, people and
// tags. Columns can be added, renamed and deleted. Every change saves as you make it.
// Dragging follows the pointer directly (a lifted copy of the card under the mouse), and the board
// scrolls sideways when you hold a card near its edge. On touch screens, move a task from its Status.
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import { ArrowRight, CalendarDays, Flag, Maximize2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import type { Member } from "@/lib/workspace";
import { Avatar, AvatarStack, avatarUrl } from "@/ui/ds";
import { PriorityChip, dueParts } from "@/ui/ds/Tasks";
import Menu, { type MenuItem } from "@/ui/ds/Menu";
import Dialog from "@/ui/ds/Dialog";
import Select from "@/ui/ds/Select";
import DatePicker from "@/ui/ds/DatePicker";

export type Task = { id: number; column: number; title: string; description: string; priority: string; due: string | null; position: number; tags: number[]; people: string[] };
type Column = { id: number; title: string; color: string | null; position: number };
type Tag = { id: number; name: string; color: string };

const PRIORITIES = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];
const byPos = (a: { position: number }, b: { position: number }) => a.position - b.position;
const stamp = () => new Date().toISOString();
const firstName = (m?: Member) => (m ? (m.full_name || m.username).split(" ")[0] : "");

export default function TaskBoard({ boardId, columns, tasks: initial, tags, members }: { boardId: number; columns: Column[]; tasks: Task[]; tags: Tag[]; members: Member[] }) {
  const supabase = createClient();
  const me = useUser((s) => s.user);
  const [cols, setCols] = useState(columns);
  const [tasks, setTasks] = useState(initial);
  const [q, setQ] = useState("");
  const [mine, setMine] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [adding, setAdding] = useState<number | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<{ col: number; before: number | null } | null>(null);
  const [newCol, setNewCol] = useState(false);
  const [renaming, setRenaming] = useState<number | null>(null);
  const [deletingCol, setDeletingCol] = useState<Column | null>(null);

  // a link can open a task (?task=<id>, from a notification); it leaves the address once it's open
  const linked = Number(useSearchParams().get("task"));
  useEffect(() => {
    if (!linked) return;
    if (tasks.some((t) => t.id === linked)) setOpen(linked);
    else toast.error("That task isn't on the board anymore");
    const url = new URL(window.location.href);
    url.searchParams.delete("task");
    window.history.replaceState(null, "", url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linked]);

  const M = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const T = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);
  const doneCol = cols[cols.length - 1]?.id; // the last column is "done": its dates aren't late
  const statusOf = (col: number) => (cols.find((c) => c.id === col)?.title || "").toLowerCase().replace(/\s+/g, "-").replace(/^to-do$/, "todo");
  const inCol = (col: number, list = tasks) => list.filter((t) => t.column === col).sort(byPos);
  const term = q.trim().toLowerCase();
  const shows = (t: Task) => (!mine || (!!me?.id && t.people.includes(me.id))) && (!term || t.title.toLowerCase().includes(term) || t.description.toLowerCase().includes(term));

  // ---------- tasks ----------
  const patch = async (id: number, p: Partial<Task>) => {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
    const row: any = { updated_at: stamp() };
    if ("title" in p) row.title = p.title;
    if ("description" in p) row.description = p.description;
    if ("priority" in p) row.priority = p.priority;
    if ("due" in p) row.due_date = p.due;
    const { error } = await supabase.from("kanban_task").update(row).eq("id", id);
    if (error) toast.error("Couldn't save that change");
  };

  const move = (id: number, col: number, before: number | null) => {
    const next = tasks.map((t) => ({ ...t }));
    const moving = next.find((t) => t.id === id)!;
    const from = moving.column;
    moving.column = col;
    const order = next.filter((t) => t.column === col && t.id !== id).sort(byPos);
    const at = before === null ? order.length : Math.max(0, order.findIndex((t) => t.id === before));
    order.splice(at, 0, moving);
    order.forEach((t, i) => (t.position = i));
    if (from !== col) next.filter((t) => t.column === from).sort(byPos).forEach((t, i) => (t.position = i));
    const changed = next.filter((t) => {
      const o = tasks.find((x) => x.id === t.id)!;
      return o.column !== t.column || o.position !== t.position;
    });
    setTasks(next);
    for (const t of changed) {
      supabase
        .from("kanban_task")
        .update({ column_id: t.column, position: t.position, status: statusOf(t.column), updated_at: stamp() } as any)
        .eq("id", t.id)
        .then(({ error }) => error && toast.error("Couldn't move that task"));
    }
  };

  const addTask = async (d: Draft) => {
    const col = d.column;
    const position = inCol(col).length;
    const now = stamp();
    const { data, error } = await supabase
      .from("kanban_task")
      .insert({ board_id: boardId, column_id: col, title: d.title, description: d.description, priority: d.priority, due_date: d.due, status: statusOf(col), position, created_at: now, updated_at: now } as any)
      .select()
      .single();
    if (error || !data) return void toast.error("Couldn't add the task");
    const id = (data as any).id as number;
    setTasks((ts) => [...ts, { id, column: col, title: d.title, description: d.description, priority: d.priority, due: d.due, position, tags: d.tags, people: d.people }]);
    if (d.people.length) {
      const { error: e2 } = await supabase.from("kanban_task_assignee").insert(d.people.map((user_id) => ({ task_id: id, user_id, assigned_at: now })) as any);
      if (e2) toast.error("Added the task, but couldn't add the people");
    }
    if (d.tags.length) {
      const { error: e3 } = await supabase.from("kanban_task_tag").insert(d.tags.map((tag_id) => ({ task_id: id, tag_id })) as any);
      if (e3) toast.error("Added the task, but couldn't add the tags");
    }
    return id;
  };

  const toggleTag = async (t: Task, tag: number) => {
    const on = t.tags.includes(tag);
    setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, tags: on ? x.tags.filter((y) => y !== tag) : [...x.tags, tag] } : x)));
    const { error } = on ? await supabase.from("kanban_task_tag").delete().eq("task_id", t.id).eq("tag_id", tag) : await supabase.from("kanban_task_tag").insert({ task_id: t.id, tag_id: tag } as any);
    if (error) toast.error("Couldn't change the tags");
  };

  const togglePerson = async (t: Task, user: string) => {
    const on = t.people.includes(user);
    setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, people: on ? x.people.filter((y) => y !== user) : [...x.people, user] } : x)));
    const { error } = on
      ? await supabase.from("kanban_task_assignee").delete().eq("task_id", t.id).eq("user_id", user)
      : await supabase.from("kanban_task_assignee").insert({ task_id: t.id, user_id: user, assigned_at: stamp() } as any);
    if (error) toast.error("Couldn't change who's on it");
  };

  const removeTask = (t: Task) => {
    setOpen(null);
    setTasks((ts) => ts.filter((x) => x.id !== t.id));
    let done = false;
    const commit = async () => {
      if (done) return;
      done = true;
      await supabase.from("kanban_task_tag").delete().eq("task_id", t.id);
      await supabase.from("kanban_task_assignee").delete().eq("task_id", t.id);
      await supabase.from("kanban_task").delete().eq("id", t.id);
    };
    toast(`Deleted "${t.title}"`, {
      action: {
        label: "Undo",
        onClick: () => {
          done = true;
          setTasks((ts) => [...ts, t]);
        },
      },
      onAutoClose: commit,
      onDismiss: commit,
    });
  };

  // ---------- columns ----------
  const addColumn = async (title: string) => {
    const position = cols.length;
    const now = stamp();
    const { data, error } = await supabase.from("kanban_column").insert({ board_id: boardId, title, color: "#6B7280", position, created_at: now, updated_at: now } as any).select().single();
    if (error || !data) return toast.error("Couldn't add the column");
    setCols((cs) => [...cs, { id: (data as any).id, title, color: "#6B7280", position }]);
  };
  const renameColumn = async (c: Column, title: string) => {
    setRenaming(null);
    if (!title || title === c.title) return;
    setCols((cs) => cs.map((x) => (x.id === c.id ? { ...x, title } : x)));
    const { error } = await supabase.from("kanban_column").update({ title, updated_at: stamp() } as any).eq("id", c.id);
    if (error) toast.error("Couldn't rename the column");
  };
  const deleteColumn = async () => {
    const c = deletingCol!;
    setDeletingCol(null);
    const gone = inCol(c.id).map((t) => t.id);
    setCols((cs) => cs.filter((x) => x.id !== c.id));
    setTasks((ts) => ts.filter((t) => t.column !== c.id));
    if (gone.length) {
      await supabase.from("kanban_task_tag").delete().in("task_id", gone);
      await supabase.from("kanban_task_assignee").delete().in("task_id", gone);
      await supabase.from("kanban_task").delete().in("id", gone);
    }
    const { error } = await supabase.from("kanban_column").delete().eq("id", c.id);
    if (error) toast.error("Couldn't delete the column");
    else toast(`Deleted ${c.title}`);
  };

  // ---------- drag and drop ----------
  const boardRef = useRef<HTMLDivElement>(null);
  const overRef = useRef<{ col: number; before: number | null } | null>(null);
  const dragged = useRef(false);
  const startDrag = (e: React.PointerEvent<HTMLDivElement>, t: Task) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const s0 = { x: e.clientX, y: e.clientY };
    let ghost: HTMLElement | null = null;
    let raf = 0;
    let last = { x: e.clientX, y: e.clientY };
    const scroll = () => {
      const b = boardRef.current;
      if (!ghost || !b) return;
      const br = b.getBoundingClientRect();
      if (last.x > br.right - 60) b.scrollLeft += 12;
      else if (last.x < br.left + 60) b.scrollLeft -= 12;
      raf = requestAnimationFrame(scroll);
    };
    const target = (x: number, y: number) => {
      const list = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>("[data-col]");
      if (!list) return null;
      const cards = [...list.querySelectorAll<HTMLElement>("[data-task]")].filter((el) => Number(el.dataset.task) !== t.id);
      const next = cards.find((el) => {
        const cr = el.getBoundingClientRect();
        return y < cr.top + cr.height / 2;
      });
      return { col: Number(list.dataset.col), before: next ? Number(next.dataset.task) : null };
    };
    const onMove = (ev: PointerEvent) => {
      last = { x: ev.clientX, y: ev.clientY };
      if (!ghost) {
        if (Math.hypot(ev.clientX - s0.x, ev.clientY - s0.y) < 5) return;
        ghost = card.cloneNode(true) as HTMLElement;
        Object.assign(ghost.style, { position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, margin: "0", zIndex: "120", pointerEvents: "none", boxShadow: "0 18px 40px rgba(0,0,0,0.55)", opacity: "1", cursor: "grabbing" });
        document.body.appendChild(ghost);
        document.body.style.cursor = "grabbing";
        dragged.current = true;
        setDrag(t.id);
        raf = requestAnimationFrame(scroll);
      }
      ghost.style.transform = `translate3d(${ev.clientX - s0.x}px, ${ev.clientY - s0.y}px, 0) rotate(2deg)`;
      const o = target(ev.clientX, ev.clientY);
      const cur = overRef.current;
      if (o?.col !== cur?.col || o?.before !== cur?.before) {
        overRef.current = o;
        setOver(o);
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      cancelAnimationFrame(raf);
      if (!ghost) return;
      ghost.remove();
      document.body.style.cursor = "";
      const o = overRef.current;
      if (o) move(t.id, o.col, o.before);
      overRef.current = null;
      setDrag(null);
      setOver(null);
      setTimeout(() => (dragged.current = false), 0); // the click that ends a drag doesn't open the task
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  // ---------- moving around the board ----------
  // The mouse wheel, one direction at a time: on a column whose cards scroll, it only ever scrolls that column (from its
  // header and Add task too, and never on into the board once the cards end); everywhere else it slides the board
  // sideways. Shift + wheel and trackpads scroll sideways as usual.
  useEffect(() => {
    const b = boardRef.current;
    if (!b) return;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      const list = (e.target as HTMLElement).closest("[data-col]")?.querySelector<HTMLElement>("[data-list]");
      if (list && list.scrollHeight > list.clientHeight) {
        e.preventDefault();
        list.scrollTop += e.deltaY;
        return;
      }
      if (b.scrollWidth <= b.clientWidth) return;
      const max = b.scrollWidth - b.clientWidth;
      if ((e.deltaY < 0 && b.scrollLeft <= 0) || (e.deltaY > 0 && b.scrollLeft >= max)) return;
      e.preventDefault();
      b.scrollLeft += e.deltaY;
    };
    b.addEventListener("wheel", wheel, { passive: false });
    return () => b.removeEventListener("wheel", wheel);
  }, []);

  // Dragging the empty space between columns pans the board, like a canvas.
  const [panning, setPanning] = useState(false);
  const startPan = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = boardRef.current;
    if (!b || e.button !== 0 || e.pointerType === "touch" || (e.target as HTMLElement).closest("section, button, input, textarea, a")) return;
    const x0 = e.clientX;
    const left0 = b.scrollLeft;
    setPanning(true);
    const onMove = (ev: PointerEvent) => (b.scrollLeft = left0 - (ev.clientX - x0));
    const end = () => {
      setPanning(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const openTask = tasks.find((t) => t.id === open) || null;
  const shown = tasks.filter(shows).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-3 px-4 pt-4 md:px-5">
        <label className="ds-search w-full sm:w-72">
          <Search size={16} strokeWidth={1.75} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter tasks" aria-label="Filter tasks" />
        </label>
        <button type="button" onClick={() => setMine((v) => !v)} aria-pressed={mine} className={twMerge("ds-chip h-9 px-3.5 text-sm", mine && "ds-chip-active")}>
          Assigned to me
        </button>
        <span className="ml-auto text-sm text-white/45">
          {shown === tasks.length ? `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}` : `${shown} of ${tasks.length} tasks`}
        </span>
      </div>

      <div ref={boardRef} onPointerDown={startPan} className={twMerge("scroll flex min-h-0 flex-1 items-start gap-3 overflow-x-auto px-4 py-4 md:px-5", panning && "cursor-grabbing select-none")}>
        {cols.map((c) => {
          const list = inCol(c.id);
          const visible = list.filter(shows);
          const isOver = over?.col === c.id;
          return (
            <section key={c.id} data-col={c.id} className="flex max-h-full w-[min(296px,85vw)] shrink-0 flex-col rounded-2xl bg-white/[0.03]" aria-label={c.title}>
              <header data-menu-host className="group/col flex h-12 shrink-0 items-center gap-2 pl-4 pr-1.5">
                <span className="size-2 shrink-0 rounded-full" style={{ background: c.color || "#6B7280" }} aria-hidden />
                {renaming === c.id ? (
                  <input
                    autoFocus
                    defaultValue={c.title}
                    onBlur={(e) => renameColumn(c, e.target.value.trim())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                      if (e.key === "Escape") setRenaming(null);
                    }}
                    className="min-w-0 flex-1 rounded-lg bg-blackLight px-2 py-1 text-sm font-semibold text-white outline-none ring-1 ring-primary/60"
                  />
                ) : (
                  <h3 className="truncate text-sm font-semibold text-white">{c.title}</h3>
                )}
                {renaming !== c.id && <span className="text-sm text-white/40">{list.length}</span>}
                <span className="ml-auto flex items-center">
                  <button type="button" onClick={() => setAdding(c.id)} className="ds-icon-btn ds-icon-btn-sm" aria-label={`Add a task to ${c.title}`} title="Add task">
                    <Plus size={16} />
                  </button>
                  <Menu
                    label={`${c.title} options`}
                    width={200}
                    items={[
                      { label: "Rename column", icon: Pencil, onSelect: () => setRenaming(c.id) },
                      "separator",
                      { label: "Delete column", icon: Trash2, danger: true, onSelect: () => setDeletingCol(c) },
                    ]}
                  />
                </span>
              </header>

              <div data-list className="scroll flex min-h-[56px] flex-col gap-2 overflow-y-auto px-2 pb-2">
                {visible.map((t) => (
                  <div key={t.id} className="flex flex-col gap-2">
                    {isOver && over?.before === t.id && <Drop />}
                    <Card
                      t={t}
                      tags={t.tags.map((id) => T.get(id)).filter(Boolean) as Tag[]}
                      people={t.people.map((id) => M.get(id)).filter(Boolean) as Member[]}
                      done={c.id === doneCol}
                      menu={[
                        { label: "Open task", icon: Maximize2, onSelect: () => setOpen(t.id) },
                        "separator",
                        ...cols.filter((x) => x.id !== t.column).map((x) => ({ label: `Move to ${x.title}`, icon: ArrowRight, onSelect: () => move(t.id, x.id, null) })),
                        "separator",
                        ...PRIORITIES.map((p) => ({ label: `${p.label} priority`, icon: Flag, checked: String(t.priority).toLowerCase() === p.value, onSelect: () => patch(t.id, { priority: p.value }) })),
                        "separator",
                        { label: "Delete task", icon: Trash2, danger: true, onSelect: () => removeTask(t) },
                      ]}
                      dragging={drag === t.id}
                      onOpen={() => !dragged.current && setOpen(t.id)}
                      onPointerDown={(e) => startDrag(e, t)}
                    />
                  </div>
                ))}
                {isOver && over?.before === null && <Drop />}
                {!visible.length && !isOver && <p className="px-2 py-3 text-center text-xs text-white/30">{list.length ? "No matching tasks" : "Nothing here yet"}</p>}
              </div>

              <button type="button" onClick={() => setAdding(c.id)} className="mx-2 mb-2 flex h-9 shrink-0 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-white/45 transition-colors hover:bg-white/[0.05] hover:text-white">
                <Plus size={16} /> Add task
              </button>
            </section>
          );
        })}

        <div className="w-[min(296px,85vw)] shrink-0">
          {newCol ? (
            <div className="rounded-2xl bg-white/[0.03] p-2">
              <input
                autoFocus
                placeholder="Column name"
                className="ds-input"
                onBlur={(e) => (e.target.value.trim() && addColumn(e.target.value.trim()), setNewCol(false))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                  if (e.key === "Escape") setNewCol(false);
                }}
              />
            </div>
          ) : (
            <button type="button" onClick={() => setNewCol(true)} className="flex h-12 w-full items-center gap-2 rounded-2xl border border-dashed border-white/10 px-4 text-sm font-medium text-white/45 transition-colors hover:border-white/20 hover:text-white">
              <Plus size={16} /> Add column
            </button>
          )}
        </div>
      </div>

      {adding !== null && (
        <NewTaskDialog
          column={adding}
          cols={cols}
          tags={tags}
          members={members}
          onClose={() => setAdding(null)}
          onAdd={async (d, another) => {
            const id = await addTask(d);
            if (!id) return false;
            toast.success(`Added “${d.title}”`);
            if (!another) setAdding(null);
            return true;
          }}
        />
      )}

      {openTask && (
        <TaskDialog
          t={openTask}
          cols={cols}
          tags={tags}
          members={members}
          onClose={() => setOpen(null)}
          onPatch={(p) => patch(openTask.id, p)}
          onMove={(col) => col !== openTask.column && move(openTask.id, col, null)}
          onTag={(id) => toggleTag(openTask, id)}
          onPerson={(id) => togglePerson(openTask, id)}
          onDelete={() => removeTask(openTask)}
        />
      )}

      <Dialog
        open={!!deletingCol}
        onClose={() => setDeletingCol(null)}
        title={`Delete ${deletingCol?.title}?`}
        footer={
          <>
            <button type="button" onClick={() => setDeletingCol(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={deleteColumn} className="ds-btn ds-btn-danger">
              Delete
            </button>
          </>
        }
      >
        <p className="ds-meta">
          {deletingCol && inCol(deletingCol.id).length
            ? `Its ${inCol(deletingCol.id).length} ${inCol(deletingCol.id).length === 1 ? "task goes" : "tasks go"} with it. This can't be undone.`
            : "This can't be undone."}
        </p>
      </Dialog>
    </div>
  );
}

function Drop() {
  return <div className="h-1 rounded-full bg-primary" aria-hidden />;
}

function Card({
  t,
  tags,
  people,
  done,
  dragging,
  menu,
  onOpen,
  onPointerDown,
}: {
  t: Task;
  tags: Tag[];
  people: Member[];
  done: boolean;
  dragging: boolean;
  menu: MenuItem[];
  onOpen: () => void;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
}) {
  const due = dueParts(t.due);
  return (
    <div
      data-task={t.id}
      data-menu-host
      onPointerDown={onPointerDown}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
      role="button"
      tabIndex={0}
      aria-label={t.title}
      className={twMerge(
        "group/card relative cursor-pointer select-none rounded-xl border border-white/[0.06] bg-[#181818] p-3.5 outline-none transition-colors hover:border-white/15 focus-visible:ring-2 focus-visible:ring-primary/60",
        dragging && "opacity-40",
      )}
    >
      {/* … on hover (and right-click anywhere on the card) */}
      <span onPointerDown={(e) => e.stopPropagation()} className="absolute right-2 top-2 rounded-full bg-[#181818] opacity-0 transition-opacity focus-within:opacity-100 group-hover/card:opacity-100">
        <Menu label={`Options for ${t.title}`} items={menu} width={220} triggerClassName="size-7" />
      </span>
      {tags.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5 pr-6">
          {tags.map((tag) => (
            <TagChip key={tag.id} tag={tag} />
          ))}
        </div>
      )}
      <p className={twMerge("text-sm font-semibold leading-5 text-white", !tags.length && "pr-6", done && "text-white/60 line-through decoration-white/30")}>{t.title}</p>
      {t.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/50">{t.description}</p>}
      <div className="mt-3 flex items-center gap-2.5">
        <PriorityChip priority={t.priority} className="px-2 py-0.5" />
        {due && (
          <span className={twMerge("inline-flex items-center gap-1 text-xs font-medium text-white/50", !done && due.late && "text-[#FF8080]", !done && due.soon && "text-[#FCD34D]")} title={due.when}>
            <CalendarDays size={13} strokeWidth={1.75} />
            {due.date}
          </span>
        )}
        {people.length > 0 && (
          <span className="ml-auto" title={people.map((p) => p.full_name || p.username).join(", ")}>
            <AvatarStack people={people.map((p) => ({ src: avatarUrl(p.avatar_url), alt: p.full_name || p.username }))} max={3} size="xs" />
          </span>
        )}
      </div>
    </div>
  );
}

function TagChip({ tag, on, onClick }: { tag: Tag; on?: boolean; onClick?: () => void }) {
  const inner = (
    <>
      <span className="size-1.5 rounded-full" style={{ background: tag.color }} aria-hidden />
      {tag.name}
    </>
  );
  if (!onClick) return <span className="inline-flex h-5 items-center gap-1.5 rounded-full bg-white/[0.06] px-2 text-[11px] font-medium text-white/75">{inner}</span>;
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={twMerge("ds-chip h-8 gap-2 px-3 text-sm", on && "ds-chip-active")}>
      {inner}
    </button>
  );
}

type Draft = { title: string; column: number; priority: string; due: string | null; description: string; people: string[]; tags: number[] };

// Adding a task: the same fields as an open task, set to the column you added from. "Add task" closes it,
// "Add another" keeps it open (empty again, same column) for the next one.
function NewTaskDialog({
  column,
  cols,
  tags,
  members,
  onClose,
  onAdd,
}: {
  column: number;
  cols: Column[];
  tags: Tag[];
  members: Member[];
  onClose: () => void;
  onAdd: (d: Draft, another: boolean) => Promise<boolean>;
}) {
  const blank = (): Draft => ({ title: "", column, priority: "medium", due: null, description: "", people: [], tags: [] });
  const [d, setD] = useState<Draft>(blank);
  const [busy, setBusy] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const flip = <K extends "people" | "tags">(k: K, v: Draft[K][number]) =>
    setD((x) => ({ ...x, [k]: (x[k] as any[]).includes(v) ? (x[k] as any[]).filter((y) => y !== v) : [...(x[k] as any[]), v] }));
  const ok = d.title.trim().length > 0;

  const submit = async (another: boolean) => {
    if (!ok || busy) return titleRef.current?.focus();
    setBusy(true);
    const done = await onAdd({ ...d, title: d.title.trim(), description: d.description.trim() }, another);
    setBusy(false);
    if (done && another) {
      setD({ ...blank(), column: d.column });
      titleRef.current?.focus();
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="New task"
      width={560}
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary mr-auto">
            Cancel
          </button>
          <button type="button" onClick={() => submit(true)} disabled={!ok || busy} className="ds-btn ds-btn-tertiary">
            Add another
          </button>
          <button type="button" onClick={() => submit(false)} disabled={!ok || busy} className="ds-btn ds-btn-primary">
            {busy ? "Adding..." : "Add task"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5 pb-2">
        <Field label="Title">
          <input
            ref={titleRef}
            autoFocus
            value={d.title}
            onChange={(e) => set({ title: e.target.value.slice(0, 120) })}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), submit(false))}
            placeholder="What needs doing?"
            aria-label="Task title"
            data-gramm="false"
            data-gramm_editor="false"
            data-enable-grammarly="false"
            className="ds-input text-base font-semibold"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1fr_1fr_1.3fr]">
          <Field label="Status">
            <Select label="Status" value={String(d.column)} onChange={(v) => set({ column: Number(v) })} options={cols.map((c) => ({ value: String(c.id), label: c.title }))} />
          </Field>
          <Field label="Priority">
            <Select label="Priority" value={d.priority} onChange={(v) => set({ priority: v })} options={PRIORITIES} />
          </Field>
          <Field label="Due" className="col-span-2 sm:col-span-1">
            <DatePicker label="Due date" placeholder="No due date" value={d.due ? new Date(d.due) : null} onChange={(x) => set({ due: x ? x.toISOString() : null })} />
          </Field>
        </div>

        <Field label="Description">
          <textarea value={d.description} onChange={(e) => set({ description: e.target.value })} rows={4} placeholder="Add details, links or acceptance criteria" className="ds-textarea" />
        </Field>

        <Field label="Who's on it">
          <div className="flex flex-wrap gap-2">
            {members.map((m) => {
              const on = d.people.includes(m.id);
              return (
                <button key={m.id} type="button" onClick={() => flip("people", m.id)} aria-pressed={on} className={twMerge("ds-chip h-8 gap-2 pl-1 pr-3 text-sm", on && "ds-chip-active")}>
                  <Avatar src={avatarUrl(m.avatar_url)} size="xs" />
                  {firstName(m)}
                </button>
              );
            })}
          </div>
        </Field>

        {tags.length > 0 && (
          <Field label="Tags">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <TagChip key={tag.id} tag={tag} on={d.tags.includes(tag.id)} onClick={() => flip("tags", tag.id)} />
              ))}
            </div>
          </Field>
        )}
      </div>
    </Dialog>
  );
}

function TaskDialog({
  t,
  cols,
  tags,
  members,
  onClose,
  onPatch,
  onMove,
  onTag,
  onPerson,
  onDelete,
}: {
  t: Task;
  cols: Column[];
  tags: Tag[];
  members: Member[];
  onClose: () => void;
  onPatch: (p: Partial<Task>) => void;
  onMove: (col: number) => void;
  onTag: (id: number) => void;
  onPerson: (id: string) => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(t.title);
  const [desc, setDesc] = useState(t.description);

  return (
    <Dialog
      open
      onClose={onClose}
      title="Task"
      width={560}
      footer={
        <>
          <button type="button" onClick={onDelete} className="ds-btn ds-btn-tertiary mr-auto text-[#FF8080] hover:text-[#FF8080]">
            <Trash2 size={16} /> Delete
          </button>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-primary">
            Done
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5 pb-2">
        <Field label="Title">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 120))}
            onBlur={() => title.trim() && title.trim() !== t.title && onPatch({ title: title.trim() })}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            aria-label="Task title"
            className="ds-input text-base font-semibold"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1fr_1fr_1.3fr]">
          <Field label="Status">
            <Select label="Status" value={String(t.column)} onChange={(v) => onMove(Number(v))} options={cols.map((c) => ({ value: String(c.id), label: c.title }))} />
          </Field>
          <Field label="Priority">
            <Select label="Priority" value={String(t.priority).toLowerCase() === "mid" ? "medium" : String(t.priority).toLowerCase()} onChange={(v) => onPatch({ priority: v })} options={PRIORITIES} />
          </Field>
          <Field label="Due" className="col-span-2 sm:col-span-1">
            <DatePicker label="Due date" placeholder="No due date" value={t.due ? new Date(t.due) : null} onChange={(d) => onPatch({ due: d ? d.toISOString() : null })} />
          </Field>
        </div>

        <Field label="Description">
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            onBlur={() => desc !== t.description && onPatch({ description: desc })}
            rows={4}
            placeholder="Add details, links or acceptance criteria"
            className="ds-textarea"
          />
        </Field>

        <Field label="Who's on it">
          <div className="flex flex-wrap gap-2">
            {members.map((m) => {
              const on = t.people.includes(m.id);
              return (
                <button key={m.id} type="button" onClick={() => onPerson(m.id)} aria-pressed={on} className={twMerge("ds-chip h-8 gap-2 pl-1 pr-3 text-sm", on && "ds-chip-active")}>
                  <Avatar src={avatarUrl(m.avatar_url)} size="xs" />
                  {firstName(m)}
                </button>
              );
            })}
          </div>
        </Field>

        {tags.length > 0 && (
          <Field label="Tags">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <TagChip key={tag.id} tag={tag} on={t.tags.includes(tag.id)} onClick={() => onTag(tag.id)} />
              ))}
            </div>
          </Field>
        )}
      </div>
    </Dialog>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={twMerge("flex min-w-0 flex-col gap-2", className)}>
      <span className="text-sm font-semibold text-white">{label}</span>
      {children}
    </div>
  );
}
