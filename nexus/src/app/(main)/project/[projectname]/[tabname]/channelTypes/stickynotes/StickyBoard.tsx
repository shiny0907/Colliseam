"use client";
// The sticky-notes board: a canvas you can pan and zoom, with sticky notes, text and pen drawings on it.
// Moving and resizing write straight to the page while the pointer moves and save once when it lets
// go, so a note sticks to the mouse with no lag.
//   Select (V): click to select, Shift-click to add, drag to move, double-click to write
//   Hand (H) or hold Space: drag to pan.  Note (N), Text (T): click to place.  Pen (P): draw
//   Wheel pans, Ctrl/Cmd + wheel zooms. Delete removes, Ctrl/Cmd + D duplicates, Esc deselects.
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";
import {
  AArrowDown,
  AArrowUp,
  AlignCenter,
  AlignLeft,
  Copy,
  Hand,
  Link2,
  Lock,
  LockOpen,
  Maximize,
  Minus,
  MousePointer2,
  PenLine,
  Pin,
  PinOff,
  Plus,
  StickyNote,
  Trash2,
  Type,
  type LucideIcon,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import type { StickyNote as Note } from "@/lib/store/zustand/stickynotes";
import type { Member } from "@/lib/workspace";
import { AvatarStack, avatarUrl, EmptyState } from "@/ui/ds";
import { KIND_ICON } from "@/lib/channelIcons";
import ChannelHeader from "../../components/ChannelHeader";
import MemberList from "../../components/MemberList";
import SidePanel, { SidePanelButton, useSidePanel } from "../../components/SidePanel";

type Kind = "note" | "text" | "draw";
type Meta = { kind?: Kind; size?: number; align?: "left" | "center"; locked?: boolean; path?: string; vw?: number; vh?: number };
type Tool = "select" | "hand" | "note" | "text" | "draw";
type Corner = "nw" | "ne" | "sw" | "se";
type Pt = { x: number; y: number };

const COLORS = [
  ["sticky-default", "Peach"],
  ["sticky-yellow", "Yellow"],
  ["sticky-green", "Green"],
  ["sticky-blue", "Blue"],
  ["sticky-purple", "Purple"],
  ["sticky-red", "Pink"],
  ["sticky-white", "White"],
] as const;
const SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48];
const MIN: Record<Kind, [number, number]> = { note: [140, 100], text: [60, 32], draw: [16, 16] };
const fill = (c?: string | null) => `rgb(var(--${c || "sticky-default"}-bg))`;
const metaOf = (n: Note): Meta => (n.style && typeof n.style === "object" ? n.style : {});
const kindOf = (n: Note): Kind => metaOf(n).kind || "note";
const sizeOf = (n: Note) => metaOf(n).size || (kindOf(n) === "text" ? 24 : 16);
const clampZ = (z: number) => Math.min(2, Math.max(0.25, z));
const URL_RE = /https?:\/\/[^\s)]+/g;
const f1 = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
// a smooth line through the points (quadratic curves through the midpoints)
function smooth(pts: Pt[]) {
  if (pts.length < 3) return `M${pts.map(f1).join(" L")}`;
  let d = `M${f1(pts[0])}`;
  for (let i = 1; i < pts.length - 1; i++) d += ` Q${f1(pts[i])} ${f1({ x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 })}`;
  return `${d} L${f1(pts[pts.length - 1])}`;
}
const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));

type Channel = { id: number; name: string; projectId: number; projectName: string; type: string; description?: string | null };

export default function StickyBoard({ channel, notes: initial, members }: { channel: Channel; notes: Note[]; members: Member[] }) {
  const supabase = createClient();
  const me = useUser((s) => s.user);
  const [notes, setNotes] = useState<Note[]>(initial);
  const [tool, setTool] = useState<Tool>("select");
  const [sel, setSel] = useState<number[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [cam, setCam] = useState({ x: 40, y: 40, z: 1 });
  const [busy, setBusy] = useState(false); // moving or resizing: the toolbar hides
  const [panning, setPanning] = useState(false);
  const [space, setSpace] = useState(false);
  const [colors, setColors] = useState(false);
  const [toolColor, setToolColor] = useState<Record<"note" | "text" | "draw", string>>({ note: "sticky-default", text: "sticky-white", draw: "sticky-white" });
  const [tab, setTab] = useState<"Members" | "Pins" | "Links">("Members");
  const panel = useSidePanel();

  const view = useRef<HTMLDivElement>(null);
  const live = useRef<SVGPathElement>(null);
  const els = useRef(new Map<number, HTMLDivElement>());
  const camRef = useRef(cam);
  const notesRef = useRef(notes);
  const selRef = useRef(sel);
  const toolRef = useRef(tool);
  const spaceRef = useRef(false);
  camRef.current = cam;
  notesRef.current = notes;
  selRef.current = sel;
  toolRef.current = space ? "hand" : tool;

  // ---------- saving ----------
  const save = useCallback(async (id: number, patch: Partial<Note>) => {
    setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...patch } : n)));
    const { error } = await supabase.from("project_stickynotes").update({ ...patch, is_edited: true } as any).eq("id", id);
    if (error) toast.error("Couldn't save that change");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setMeta = (n: Note, patch: Meta) => save(n.id, { style: { ...metaOf(n), ...patch } });

  const create = async (row: Partial<Note>) => {
    const { data, error } = await supabase
      .from("project_stickynotes")
      .insert({ title: "", content: "", color: "sticky-default", creator: me?.id, channel_parent: channel.id, is_pinned: false, is_edited: false, ...row } as any)
      .select()
      .single();
    if (error || !data) {
      toast.error("Couldn't add that to the board");
      return null;
    }
    setNotes((ns) => (ns.some((n) => n.id === (data as Note).id) ? ns : [...ns, data as Note]));
    return data as Note;
  };

  // other people's changes, when the server sends them
  useEffect(() => {
    const sub = supabase
      .channel(`stickynotes:${channel.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "project_stickynotes", filter: `channel_parent=eq.${channel.id}` }, (p: any) => {
        if (p.eventType === "INSERT") setNotes((ns) => (ns.some((n) => n.id === p.new.id) ? ns : [...ns, p.new]));
        if (p.eventType === "UPDATE") setNotes((ns) => ns.map((n) => (n.id === p.new.id ? { ...n, ...p.new } : n)));
        if (p.eventType === "DELETE") setNotes((ns) => ns.filter((n) => n.id !== p.old.id));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(sub);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel.id]);

  // ---------- camera ----------
  const toWorld = (cx: number, cy: number): Pt => {
    const r = view.current!.getBoundingClientRect();
    const c = camRef.current;
    return { x: (cx - r.left - c.x) / c.z, y: (cy - r.top - c.y) / c.z };
  };
  const zoomTo = useCallback((z: number, px?: number, py?: number) => {
    setCam((c) => {
      const v = view.current!;
      const x = px ?? v.clientWidth / 2;
      const y = py ?? v.clientHeight / 2;
      const z2 = clampZ(z);
      return { z: z2, x: x - ((x - c.x) * z2) / c.z, y: y - ((y - c.y) * z2) / c.z };
    });
  }, []);
  const fit = useCallback(() => {
    const v = view.current;
    const list = notesRef.current;
    if (!v) return;
    if (!list.length) return setCam({ x: 40, y: 40, z: 1 });
    const x0 = Math.min(...list.map((n) => n.x));
    const y0 = Math.min(...list.map((n) => n.y));
    const x1 = Math.max(...list.map((n) => n.x + n.width));
    const y1 = Math.max(...list.map((n) => n.y + n.height));
    const W = v.clientWidth;
    const H = v.clientHeight - 72; // room for the tool bar
    const z = clampZ(Math.min(1, (W - 96) / (x1 - x0), (H - 96) / (y1 - y0)));
    setCam({ z, x: (W - (x1 - x0) * z) / 2 - x0 * z, y: (H - (y1 - y0) * z) / 2 - y0 * z });
  }, []);
  useLayoutEffect(fit, [fit]);

  useEffect(() => {
    const v = view.current!;
    const wheel = (e: WheelEvent) => {
      if (isTyping(e.target) && !e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const r = v.getBoundingClientRect();
        zoomTo(camRef.current.z * Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * 0.006), e.clientX - r.left, e.clientY - r.top);
      } else setCam((c) => ({ ...c, x: c.x - e.deltaX, y: c.y - e.deltaY }));
    };
    v.addEventListener("wheel", wheel, { passive: false });
    return () => v.removeEventListener("wheel", wheel);
  }, [zoomTo]);

  const focusNote = (n: Note) => {
    const v = view.current!;
    setCam((c) => ({ ...c, x: v.clientWidth / 2 - (n.x + n.width / 2) * c.z, y: v.clientHeight / 2 - (n.y + n.height / 2) * c.z }));
    setSel([n.id]);
  };

  // ---------- pointer: drag the window listeners, never React state, while moving ----------
  const follow = (move: (e: PointerEvent) => void, up: (e: PointerEvent) => void) => {
    const end = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      up(e);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const pan = (e: React.PointerEvent) => {
    const s = { x: e.clientX, y: e.clientY, cx: camRef.current.x, cy: camRef.current.y };
    setPanning(true);
    follow(
      (ev) => setCam((c) => ({ ...c, x: s.cx + ev.clientX - s.x, y: s.cy + ev.clientY - s.y })),
      () => setPanning(false),
    );
  };

  const onNoteDown = useCallback((e: React.PointerEvent, n: Note) => {
    if (e.button !== 0 || toolRef.current !== "select") return; // other tools act on the canvas under it
    e.stopPropagation();
    const cur = selRef.current;
    const ids = e.shiftKey ? (cur.includes(n.id) ? cur.filter((i) => i !== n.id) : [...cur, n.id]) : cur.includes(n.id) ? cur : [n.id];
    setSel(ids);
    setColors(false);
    // the note you grab comes to the front
    setNotes((ns) => (ns[ns.length - 1]?.id === n.id ? ns : [...ns.filter((x) => x.id !== n.id), ns.find((x) => x.id === n.id)!]));
    const moving = notesRef.current.filter((m) => ids.includes(m.id) && !metaOf(m).locked);
    if (!moving.length) return;
    const s = { x: e.clientX, y: e.clientY };
    let moved = false;
    let dx = 0;
    let dy = 0;
    follow(
      (ev) => {
        if (!moved && Math.hypot(ev.clientX - s.x, ev.clientY - s.y) < 3) return;
        if (!moved) {
          moved = true;
          setBusy(true);
        }
        const z = camRef.current.z;
        dx = (ev.clientX - s.x) / z;
        dy = (ev.clientY - s.y) / z;
        for (const m of moving) {
          const el = els.current.get(m.id);
          if (el) el.style.transform = `translate3d(${m.x + dx}px, ${m.y + dy}px, 0)`;
        }
      },
      () => {
        if (!moved) return;
        setBusy(false);
        for (const m of moving) save(m.id, { x: Math.round(m.x + dx), y: Math.round(m.y + dy) });
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onResize = useCallback((e: React.PointerEvent, n: Note, corner: Corner) => {
    e.stopPropagation();
    const el = els.current.get(n.id);
    if (!el) return;
    const [mw, mh] = MIN[kindOf(n)];
    const s = { x: e.clientX, y: e.clientY };
    let box = { x: n.x, y: n.y, width: n.width, height: n.height };
    setBusy(true);
    follow(
      (ev) => {
        const z = camRef.current.z;
        const dx = (ev.clientX - s.x) / z;
        const dy = (ev.clientY - s.y) / z;
        const w = Math.max(mw, corner.includes("e") ? n.width + dx : n.width - dx);
        const h = Math.max(mh, corner.includes("s") ? n.height + dy : n.height - dy);
        box = { width: w, height: h, x: corner.includes("w") ? n.x + n.width - w : n.x, y: corner.includes("n") ? n.y + n.height - h : n.y };
        el.style.width = `${w}px`;
        el.style.height = `${h}px`;
        el.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
      },
      () => {
        setBusy(false);
        save(n.id, { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) });
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addAt = async (kind: "note" | "text", p: Pt) => {
    const size = kind === "note" ? { width: 220, height: 180 } : { width: 260, height: 48 };
    setTool("select");
    const n = await create({
      x: Math.round(p.x - size.width / 2),
      y: Math.round(p.y - size.height / 2),
      ...size,
      color: toolColor[kind],
      style: kind === "text" ? { kind: "text", size: 24 } : null,
    });
    if (n) {
      setSel([n.id]);
      setEditing(n.id);
    }
  };

  const draw = (e: React.PointerEvent, p: Pt) => {
    const pts = [p];
    const path = live.current!;
    path.setAttribute("d", `M${f1(p)}`);
    follow(
      (ev) => {
        const q = toWorld(ev.clientX, ev.clientY);
        const last = pts[pts.length - 1];
        if (Math.hypot(q.x - last.x, q.y - last.y) < 2 / camRef.current.z) return;
        pts.push(q);
        path.setAttribute("d", smooth(pts));
      },
      async () => {
        if (pts.length < 2) return path.setAttribute("d", "");
        const pad = 6;
        const x0 = Math.min(...pts.map((q) => q.x)) - pad;
        const y0 = Math.min(...pts.map((q) => q.y)) - pad;
        const vw = Math.max(...pts.map((q) => q.x)) + pad - x0;
        const vh = Math.max(...pts.map((q) => q.y)) + pad - y0;
        const d = smooth(pts.map((q) => ({ x: q.x - x0, y: q.y - y0 })));
        await create({ x: Math.round(x0), y: Math.round(y0), width: Math.round(vw), height: Math.round(vh), color: toolColor.draw, style: { kind: "draw", path: d, vw, vh } });
        path.setAttribute("d", "");
      },
    );
  };

  const onCanvasDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-ui]")) return;
    if (editing !== null) (document.activeElement as HTMLElement | null)?.blur();
    setColors(false);
    const t = e.button === 1 ? "hand" : toolRef.current;
    if (e.button !== 0 && e.button !== 1) return;
    const p = toWorld(e.clientX, e.clientY);
    if (t === "note" || t === "text") return void addAt(t, p);
    if (t === "draw") return draw(e, p);
    if (t === "select" && !e.shiftKey) setSel([]);
    pan(e);
  };

  // ---------- note actions ----------
  const commitEdit = useCallback((n: Note, patch: { title?: string; content: string }) => {
    setEditing(null);
    if (kindOf(n) === "text" && !patch.content.trim()) {
      setNotes((ns) => ns.filter((x) => x.id !== n.id));
      supabase.from("project_stickynotes").delete().eq("id", n.id).then();
      return;
    }
    if (patch.content !== n.content || (patch.title ?? n.title) !== n.title) save(n.id, patch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = (ids: number[]) => {
    const gone = notesRef.current.filter((n) => ids.includes(n.id) && !metaOf(n).locked);
    if (!gone.length) return toast("Locked items can't be deleted. Unlock them first.");
    setNotes((ns) => ns.filter((n) => !gone.some((g) => g.id === n.id)));
    setSel([]);
    let undone = false;
    const commit = () => {
      if (undone) return;
      undone = true;
      supabase.from("project_stickynotes").delete().in("id", gone.map((g) => g.id)).then();
    };
    toast(gone.length === 1 ? "Deleted 1 item" : `Deleted ${gone.length} items`, {
      action: {
        label: "Undo",
        onClick: () => {
          undone = true;
          setNotes((ns) => [...ns, ...gone]);
          setSel(gone.map((g) => g.id));
        },
      },
      onAutoClose: commit,
      onDismiss: commit,
    });
  };

  const duplicate = async (ids: number[]) => {
    const made: number[] = [];
    for (const n of notesRef.current.filter((x) => ids.includes(x.id))) {
      const c = await create({ title: n.title, content: n.content, color: n.color, x: n.x + 24, y: n.y + 24, width: n.width, height: n.height, style: n.style });
      if (c) made.push(c.id);
    }
    setSel(made);
  };

  // ---------- keyboard ----------
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.altKey) return;
      const mod = e.ctrlKey || e.metaKey;
      if (e.code === "Space" && !mod) {
        e.preventDefault();
        if (!spaceRef.current) {
          spaceRef.current = true;
          setSpace(true);
        }
        return;
      }
      if (mod && e.key.toLowerCase() === "d" && selRef.current.length) return e.preventDefault(), void duplicate(selRef.current);
      if (mod && e.key === "0") return e.preventDefault(), zoomTo(1);
      if (mod && (e.key === "=" || e.key === "+")) return e.preventDefault(), zoomTo(camRef.current.z * 1.25);
      if (mod && e.key === "-") return e.preventDefault(), zoomTo(camRef.current.z / 1.25);
      if (mod) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selRef.current.length) return remove(selRef.current);
      if (e.key === "Escape") return setSel([]), setTool("select"), setColors(false);
      if (e.key === "1" && e.shiftKey) return fit();
      const keys: Record<string, Tool> = { v: "select", h: "hand", n: "note", t: "text", p: "draw" };
      const t = keys[e.key.toLowerCase()];
      if (t) setTool(t);
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spaceRef.current = false;
        setSpace(false);
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const register = useCallback((id: number, el: HTMLDivElement | null) => {
    if (el) els.current.set(id, el);
    else els.current.delete(id);
  }, []);
  const onDouble = useCallback((n: Note) => {
    if (toolRef.current !== "select" || metaOf(n).locked || kindOf(n) === "draw") return;
    setSel([n.id]);
    setEditing(n.id);
  }, []);

  // ---------- what's selected ----------
  const chosen = notes.filter((n) => sel.includes(n.id));
  const one = chosen.length === 1 ? chosen[0] : null;
  let bar: { left: number; top: number; below: boolean } | null = null;
  if (chosen.length && !busy && !panning && view.current) {
    const x0 = Math.min(...chosen.map((n) => n.x));
    const x1 = Math.max(...chosen.map((n) => n.x + n.width));
    const y0 = Math.min(...chosen.map((n) => n.y));
    const y1 = Math.max(...chosen.map((n) => n.y + n.height));
    const top = y0 * cam.z + cam.y - 56;
    const below = top < 8;
    const W = view.current.clientWidth;
    bar = { left: Math.min(W - 190, Math.max(190, ((x0 + x1) / 2) * cam.z + cam.x)), top: below ? y1 * cam.z + cam.y + 14 : top, below };
  }

  const pins = notes.filter((n) => n.is_pinned);
  const links = notes.flatMap((n) => (n.content.match(URL_RE) || []).map((url) => ({ url, n })));
  const active = space ? "hand" : tool;
  const cursor = panning ? "cursor-grabbing" : active === "hand" ? "cursor-grab" : active === "select" ? "cursor-default" : "cursor-crosshair";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ChannelHeader icon={KIND_ICON.sticky} name={channel.name} note="Sticky notes" channel={channel} members={members}>
        <button type="button" onClick={() => (panel.toggle(true), setTab("Members"))} className="mr-1 hidden rounded-full lg:block" aria-label={`${members.length} members`} title="Members">
          <AvatarStack people={members.map((m) => ({ src: avatarUrl(m.avatar_url), alt: m.full_name || m.username }))} max={4} size="xs" />
        </button>
        <SidePanelButton open={panel.open} onClick={() => panel.toggle()} />
      </ChannelHeader>

      <div className="flex min-h-0 flex-1">
        <div
          ref={view}
          onPointerDown={onCanvasDown}
          onDoubleClick={(e) => {
            if (toolRef.current !== "select" || (e.target as HTMLElement).closest("[data-note],[data-ui]")) return;
            addAt("note", toWorld(e.clientX, e.clientY));
          }}
          className={twMerge("relative min-w-0 flex-1 touch-none select-none overflow-hidden bg-[#111]", cursor)}
          style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)", backgroundSize: `${24 * cam.z}px ${24 * cam.z}px`, backgroundPosition: `${cam.x}px ${cam.y}px` }}
        >
          <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.z})` }}>
            {notes.map((n) => (
              <NoteView
                key={n.id}
                n={n}
                selected={sel.includes(n.id)}
                editing={editing === n.id}
                z={sel.includes(n.id) ? cam.z : undefined}
                handles={!!one && one.id === n.id && !metaOf(n).locked && editing !== n.id}
                register={register}
                onDown={onNoteDown}
                onDouble={onDouble}
                onResize={onResize}
                onCommit={commitEdit}
              />
            ))}
            <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden>
              <path ref={live} fill="none" stroke={fill(toolColor.draw)} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {!notes.length && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-16">
              <EmptyState icon={<StickyNote size={22} strokeWidth={1.75} />} title="The board is empty" body="Pick the note tool below, or double-click anywhere to add a note." />
            </div>
          )}

          {/* the selection's tool bar */}
          {bar && (
            <div data-ui className="absolute z-20 -translate-x-1/2" style={{ left: bar.left, top: bar.top }} onPointerDown={(e) => e.stopPropagation()}>
              {colors && (
                <Swatches
                  className={twMerge("absolute left-1/2 -translate-x-1/2", bar.below ? "top-full mt-2" : "bottom-full mb-2")}
                  value={one?.color}
                  onPick={(c) => {
                    chosen.forEach((n) => save(n.id, { color: c }));
                    setColors(false);
                  }}
                />
              )}
              <div className="ds-popover ds-pop-in flex items-center gap-0.5 rounded-full p-1">
                <button type="button" onClick={() => setColors((o) => !o)} className={twMerge("ds-icon-btn ds-icon-btn-sm", colors && "bg-blackLight")} aria-label="Color" title="Color">
                  <span className="size-4 rounded-full ring-1 ring-inset ring-black/20" style={{ background: fill(one?.color ?? chosen[0].color) }} />
                </button>
                {one && kindOf(one) !== "draw" && (
                  <>
                    <Sep />
                    <BarBtn icon={AArrowDown} label="Smaller text" disabled={sizeOf(one) <= SIZES[0]} onClick={() => setMeta(one, { size: [...SIZES].reverse().find((s) => s < sizeOf(one)) ?? SIZES[0] })} />
                    <BarBtn icon={AArrowUp} label="Bigger text" disabled={sizeOf(one) >= SIZES[SIZES.length - 1]} onClick={() => setMeta(one, { size: SIZES.find((s) => s > sizeOf(one)) ?? SIZES[SIZES.length - 1] })} />
                    <BarBtn
                      icon={metaOf(one).align === "center" ? AlignCenter : AlignLeft}
                      label={metaOf(one).align === "center" ? "Align left" : "Center text"}
                      onClick={() => setMeta(one, { align: metaOf(one).align === "center" ? "left" : "center" })}
                    />
                  </>
                )}
                <Sep />
                {one && <BarBtn icon={one.is_pinned ? PinOff : Pin} label={one.is_pinned ? "Unpin" : "Pin"} on={one.is_pinned} onClick={() => save(one.id, { is_pinned: !one.is_pinned })} />}
                {(() => {
                  const locked = chosen.every((n) => metaOf(n).locked);
                  return <BarBtn icon={locked ? Lock : LockOpen} label={locked ? "Unlock" : "Lock"} on={locked} onClick={() => chosen.forEach((n) => setMeta(n, { locked: !locked }))} />;
                })()}
                <Sep />
                <BarBtn icon={Copy} label="Duplicate (Ctrl+D)" onClick={() => duplicate(sel)} />
                <BarBtn icon={Trash2} label="Delete" danger onClick={() => remove(sel)} />
              </div>
            </div>
          )}

          {/* tools */}
          <div data-ui className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2" onPointerDown={(e) => e.stopPropagation()}>
            {(tool === "note" || tool === "text" || tool === "draw") && (
              <Swatches value={toolColor[tool]} onPick={(c) => setToolColor((t) => ({ ...t, [tool]: c }))} />
            )}
            <div className="ds-popover flex items-center gap-1 rounded-full p-1.5" role="toolbar" aria-label="Tools">
              <ToolBtn icon={MousePointer2} label="Select" k="V" on={active === "select"} onClick={() => setTool("select")} />
              <ToolBtn icon={Hand} label="Hand" k="H" on={active === "hand"} onClick={() => setTool("hand")} />
              <Sep tall />
              <ToolBtn icon={StickyNote} label="Sticky note" k="N" on={active === "note"} onClick={() => setTool("note")} />
              <ToolBtn icon={Type} label="Text" k="T" on={active === "text"} onClick={() => setTool("text")} />
              <ToolBtn icon={PenLine} label="Pen" k="P" on={active === "draw"} onClick={() => setTool("draw")} />
            </div>
          </div>

          {/* zoom */}
          <div data-ui className="ds-popover absolute bottom-4 right-4 z-20 hidden items-center gap-0.5 rounded-full p-1 md:flex" onPointerDown={(e) => e.stopPropagation()}>
            <BarBtn icon={Minus} label="Zoom out" onClick={() => zoomTo(cam.z / 1.25)} disabled={cam.z <= 0.25} />
            <button type="button" onClick={() => zoomTo(1)} className="h-8 w-12 rounded-full text-xs font-semibold tabular-nums text-white/70 transition-colors hover:bg-blackLight hover:text-white" title="Zoom to 100%">
              {Math.round(cam.z * 100)}%
            </button>
            <BarBtn icon={Plus} label="Zoom in" onClick={() => zoomTo(cam.z * 1.25)} disabled={cam.z >= 2} />
            <Sep />
            <BarBtn icon={Maximize} label="Fit everything (Shift+1)" onClick={fit} />
          </div>
        </div>

        <SidePanel
          open={panel.open}
          tab={tab}
          onTab={setTab}
          tabs={[
            { label: "Members", content: <MemberList members={members} projectId={channel.projectId} projectName={channel.projectName} /> },
            {
              label: "Pins",
              content: pins.length ? (
                <div className="flex flex-col gap-1">
                  {pins.map((n) => (
                    <button key={n.id} type="button" onClick={() => focusNote(n)} className="flex items-start gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-blackLight">
                      <span className="mt-0.5 size-8 shrink-0 rounded-lg" style={{ background: fill(n.color) }} />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold text-white">{n.title || n.content.split("\n")[0] || "Untitled note"}</span>
                        {n.title && <span className="line-clamp-2 text-xs text-white/50">{n.content}</span>}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<Pin size={20} strokeWidth={1.75} />} title="Nothing pinned" body="Pin a note from its tool bar to keep it here." />
              ),
            },
            {
              label: "Links",
              content: links.length ? (
                <div className="flex flex-col gap-1">
                  {links.map(({ url, n }, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-blackLight">
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-blackLight text-white/60">
                        <Link2 size={16} strokeWidth={1.75} />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <a href={url} target="_blank" rel="noreferrer" className="truncate text-sm font-semibold text-[#8FB4FF] hover:underline">
                          {url.replace(/^https?:\/\/(www\.)?/, "")}
                        </a>
                        <button type="button" onClick={() => focusNote(n)} className="truncate text-left text-xs text-white/50 hover:text-white">
                          On {n.title ? `"${n.title}"` : "a note"}
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<Link2 size={20} strokeWidth={1.75} />} title="No links yet" body="Links written on notes show up here." />
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}

// ---------- pieces ----------
const NoteView = memo(function NoteView({
  n,
  selected,
  editing,
  z,
  handles,
  register,
  onDown,
  onDouble,
  onResize,
  onCommit,
}: {
  n: Note;
  selected: boolean;
  editing: boolean;
  z?: number;
  handles: boolean;
  register: (id: number, el: HTMLDivElement | null) => void;
  onDown: (e: React.PointerEvent, n: Note) => void;
  onDouble: (n: Note) => void;
  onResize: (e: React.PointerEvent, n: Note, c: Corner) => void;
  onCommit: (n: Note, patch: { title?: string; content: string }) => void;
}) {
  const m = metaOf(n);
  const kind = m.kind || "note";
  const size = sizeOf(n);
  const center = m.align === "center";
  const s = 1 / (z || 1); // keeps the outline and handles the same size at any zoom
  return (
    <div
      ref={(el) => register(n.id, el)}
      data-note
      onPointerDown={(e) => onDown(e, n)}
      onDoubleClick={() => onDouble(n)}
      className={twMerge("absolute left-0 top-0", kind === "note" && "rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.35)]", !editing && !m.locked && "cursor-grab")}
      style={{
        transform: `translate3d(${n.x}px, ${n.y}px, 0)`,
        width: n.width,
        height: n.height,
        background: kind === "note" ? fill(n.color) : undefined,
        outline: selected ? `${2 * s}px solid #4178E6` : undefined,
        outlineOffset: selected ? (kind === "note" ? 0 : 4 * s) : undefined,
      }}
    >
      {kind === "draw" ? (
        <svg viewBox={`0 0 ${m.vw || n.width} ${m.vh || n.height}`} preserveAspectRatio="none" className="h-full w-full overflow-visible">
          <path d={m.path} fill="none" stroke={fill(n.color)} strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : editing ? (
        <Editor n={n} kind={kind} size={size} center={center} onCommit={onCommit} />
      ) : (
        <div
          className={twMerge("flex h-full w-full flex-col gap-1.5 overflow-hidden", kind === "note" ? "p-4 text-[#1a1a1a]" : "px-1", center && "items-center justify-center text-center")}
          style={kind === "text" ? { color: fill(n.color) } : undefined}
        >
          {kind === "note" && n.title && <p className="text-xs font-semibold uppercase tracking-[0.06em] opacity-55">{n.title}</p>}
          {n.content.trim() ? (
            <p className={twMerge("whitespace-pre-wrap break-words leading-snug", kind === "text" ? "font-semibold" : "font-medium")} style={{ fontSize: size }}>
              {n.content}
            </p>
          ) : (
            kind === "note" && !n.title && <p className="text-sm font-medium opacity-40">Double-click to write</p>
          )}
        </div>
      )}

      {kind !== "draw" && (n.is_pinned || m.locked) && (
        <span className="pointer-events-none absolute right-2 top-2 flex gap-1 text-black/45" style={kind === "text" ? { color: "rgba(255,255,255,0.45)" } : undefined}>
          {m.locked && <Lock size={13} strokeWidth={2} />}
          {n.is_pinned && <Pin size={13} strokeWidth={2} />}
        </span>
      )}

      {handles &&
        (["nw", "ne", "sw", "se"] as Corner[]).map((c) => (
          <span
            key={c}
            onPointerDown={(e) => onResize(e, n, c)}
            className={twMerge("absolute rounded-full border-primary bg-white", c === "nw" || c === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize")}
            style={{
              width: 12 * s,
              height: 12 * s,
              borderWidth: 2 * s,
              [c.includes("n") ? "top" : "bottom"]: -6 * s - (kind === "note" ? 0 : 4 * s),
              [c.includes("w") ? "left" : "right"]: -6 * s - (kind === "note" ? 0 : 4 * s),
            }}
          />
        ))}
    </div>
  );
});

function Editor({ n, kind, size, center, onCommit }: { n: Note; kind: Kind; size: number; center: boolean; onCommit: (n: Note, patch: { title?: string; content: string }) => void }) {
  const [title, setTitle] = useState(n.title || "");
  const [content, setContent] = useState(n.content.trim() ? n.content : "");
  const done = () => onCommit(n, kind === "note" ? { title, content } : { content });
  const keys = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Escape" || (e.key === "Enter" && (e.ctrlKey || e.metaKey))) (e.target as HTMLElement).blur();
  };
  return (
    <div
      className={twMerge("flex h-full w-full cursor-text flex-col gap-1.5", kind === "note" ? "p-4 text-[#1a1a1a]" : "px-1")}
      style={kind === "text" ? { color: fill(n.color) } : undefined}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && done()}
    >
      {kind === "note" && (
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={keys}
          placeholder="Title"
          className={twMerge("w-full bg-transparent text-xs font-semibold uppercase tracking-[0.06em] opacity-55 outline-none placeholder:text-current placeholder:opacity-60", center && "text-center")}
        />
      )}
      <textarea
        autoFocus
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={keys}
        onFocus={(e) => e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length)}
        placeholder={kind === "note" ? "Write something" : "Type something"}
        className={twMerge(
          "scrollbar-hidden min-h-0 w-full flex-1 resize-none bg-transparent leading-snug outline-none placeholder:text-current placeholder:opacity-40",
          kind === "text" ? "font-semibold" : "font-medium",
          center && "text-center",
        )}
        style={{ fontSize: size }}
      />
    </div>
  );
}

function Swatches({ value, onPick, className }: { value?: string | null; onPick: (c: string) => void; className?: string }) {
  return (
    <div data-ui className={twMerge("ds-popover ds-pop-in flex items-center gap-1 rounded-full p-1.5", className)} onPointerDown={(e) => e.stopPropagation()}>
      {COLORS.map(([c, label]) => (
        <button
          key={c}
          type="button"
          onClick={() => onPick(c)}
          aria-label={label}
          aria-pressed={value === c}
          title={label}
          className={twMerge("flex size-7 items-center justify-center rounded-full transition-colors hover:bg-blackLight", value === c && "bg-blackLight")}
        >
          <span className={twMerge("size-[18px] rounded-full ring-1 ring-inset ring-black/20", value === c && "ring-2 ring-white")} style={{ background: fill(c) }} />
        </button>
      ))}
    </div>
  );
}

function Sep({ tall }: { tall?: boolean }) {
  return <span className={twMerge("mx-0.5 w-px shrink-0 bg-white/10", tall ? "h-6" : "h-5")} aria-hidden />;
}

function BarBtn({ icon: Icon, label, onClick, on, danger, disabled }: { icon: LucideIcon; label: string; onClick: () => void; on?: boolean; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={twMerge("ds-icon-btn ds-icon-btn-sm disabled:pointer-events-none disabled:opacity-30", on && "text-[#8FB4FF]", danger && "hover:bg-danger/15 hover:text-[#FF8080]")}
    >
      <Icon size={17} strokeWidth={1.75} />
    </button>
  );
}

function ToolBtn({ icon: Icon, label, k, on, onClick }: { icon: LucideIcon; label: string; k: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      title={`${label} (${k})`}
      className={twMerge("ds-icon-btn", on && "bg-primary text-white hover:bg-primaryHover hover:text-white")}
    >
      <Icon size={19} strokeWidth={1.75} />
    </button>
  );
}
