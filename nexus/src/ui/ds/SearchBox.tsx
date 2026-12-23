"use client";
// The search box for Explore and /search. Chosen tags sit inside it as chips ("# React ×") and you keep typing
// after them. While you type, a panel suggests tags, people and projects; Enter searches everything.
// Keyboard: ↑ ↓ move, Enter picks, Esc closes, Backspace on an empty box removes the last tag.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Hash, Search, X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { Avatar, avatarUrl, storageUrl } from "@/ui/ds";
import { loadIndex, match, searchHref, type SearchPerson, type SearchProject, type SearchTag } from "@/lib/search";
import { useBlocked } from "@/lib/useBlocked";

type Row =
  | { kind: "search"; key: string }
  | { kind: "tag"; key: string; tag: SearchTag }
  | { kind: "person"; key: string; person: SearchPerson }
  | { kind: "project"; key: string; project: SearchProject };

export default function SearchBox({
  value,
  onValueChange,
  tags,
  onTagsChange,
  onSubmit,
  placeholder = "Search tags, people, projects and posts",
  autoFocus,
  className,
}: {
  value: string;
  onValueChange: (v: string) => void;
  tags: string[];
  onTagsChange: (t: string[]) => void;
  // Enter, or a picked tag: run the search (the default opens /search)
  onSubmit?: (q: string, tags: string[]) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [index, setIndex] = useState<Awaited<ReturnType<typeof loadIndex>> | null>(null);

  useEffect(() => {
    loadIndex().then(setIndex);
  }, []);
  useEffect(() => {
    // not on touch screens: focusing would throw the keyboard over the page before they ask for it
    if (autoFocus && window.matchMedia("(hover: hover)").matches) input.current?.focus();
  }, [autoFocus]);
  // a click anywhere else closes the panel
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  // "#rea" looks for tags only
  const tagOnly = value.trimStart().startsWith("#");
  const q = tagOnly ? value.trimStart().slice(1) : value;
  const blocked = useBlocked();
  const found = useMemo(() => {
    if (!index) return { tags: [], people: [], projects: [] };
    const m = match(index, q, tags);
    return { ...m, people: m.people.filter((p) => !blocked.has(p.id)) };
  }, [index, q, tags, blocked]);
  const popular = useMemo(() => (index ? [...index.tags].filter((t) => !tags.includes(t.name)).sort((a, b) => b.posts - a.posts || b.followers - a.followers).slice(0, 8) : []), [index, tags]);

  const rows: Row[] = useMemo(() => {
    if (!q.trim()) return [];
    const r: Row[] = [];
    if (!tagOnly) r.push({ kind: "search", key: "search" });
    found.tags.slice(0, tagOnly ? 8 : 4).forEach((t) => r.push({ kind: "tag", key: `t-${t.id}`, tag: t }));
    if (!tagOnly) {
      found.people.slice(0, 4).forEach((p) => r.push({ kind: "person", key: `u-${p.id}`, person: p }));
      found.projects.slice(0, 3).forEach((p) => r.push({ kind: "project", key: `p-${p.id}`, project: p }));
    }
    return r;
  }, [found, q, tagOnly]);
  useEffect(() => setCursor(0), [value, tags.length]);

  const submit = (nextQ: string, nextTags: string[]) => {
    setOpen(false);
    if (onSubmit) onSubmit(nextQ, nextTags);
    else router.push(searchHref(nextQ, nextTags));
  };
  const addTag = (name: string) => {
    if (tags.some((t) => t.toLowerCase() === name.toLowerCase())) return;
    const next = [...tags, name].slice(0, 5);
    onTagsChange(next);
    onValueChange("");
    submit("", next);
    input.current?.focus();
  };
  const pick = (row: Row) => {
    if (row.kind === "search") return submit(value.trim(), tags);
    if (row.kind === "tag") return addTag(row.tag.name);
    setOpen(false);
    router.push(row.kind === "person" ? `/profile/${row.person.username}` : `/project/${encodeURIComponent(row.project.name)}`);
  };

  const showPanel = open && (rows.length > 0 || (!q.trim() && popular.length > 0) || (!!q.trim() && !!index));

  return (
    <div ref={box} className={twMerge("relative w-full", className)}>
      <div
        className={twMerge("ds-search min-h-11 cursor-text flex-wrap gap-y-1.5 rounded-[22px] py-1.5 pl-4", showPanel && "border-primary/60")}
        onClick={() => input.current?.focus()}
      >
        <Search size={18} strokeWidth={1.75} className="shrink-0 text-white/50" />
        {tags.map((t) => (
          <span key={t} className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-[#4178E6]/15 pl-2.5 pr-1 text-sm font-semibold text-[#8FB4FF]">
            <Hash size={13} strokeWidth={2.25} />
            {t}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const next = tags.filter((x) => x !== t);
                onTagsChange(next);
                submit(value.trim(), next);
              }}
              className="flex size-5 items-center justify-center rounded-full text-[#8FB4FF]/80 transition-colors hover:bg-[#4178E6]/25 hover:text-white"
              aria-label={`Remove ${t}`}
            >
              <X size={13} strokeWidth={2.25} />
            </button>
          </span>
        ))}
        <input
          ref={input}
          value={value}
          onChange={(e) => (onValueChange(e.target.value), setOpen(true))}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && rows.length) (e.preventDefault(), setOpen(true), setCursor((c) => (c + 1) % rows.length));
            else if (e.key === "ArrowUp" && rows.length) (e.preventDefault(), setCursor((c) => (c - 1 + rows.length) % rows.length));
            else if (e.key === "Enter") {
              e.preventDefault();
              if (open && rows[cursor]) pick(rows[cursor]);
              else submit(value.trim(), tags);
            } else if (e.key === "Escape") {
              if (open) (e.preventDefault(), setOpen(false));
              else input.current?.blur();
            } else if (e.key === "Backspace" && !value && tags.length) {
              const next = tags.slice(0, -1);
              onTagsChange(next);
              submit("", next);
            }
          }}
          placeholder={tags.length ? "Add words or another #tag" : placeholder}
          aria-label="Search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showPanel && rows[cursor] ? `${listId}-${rows[cursor].key}` : undefined}
          className="!w-auto min-w-[140px] flex-1 py-1"
        />
        {(value || tags.length > 0) && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onValueChange("");
              if (tags.length) {
                onTagsChange([]);
                submit("", []);
              }
              input.current?.focus();
            }}
            className="ds-icon-btn ds-icon-btn-sm -my-1 -mr-2 shrink-0"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {showPanel && (
        <div id={listId} role="listbox" aria-label="Suggestions" className="ds-popover ds-pop-in scroll absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-[min(480px,70vh)] overflow-y-auto p-1.5">
          {!q.trim() ? (
            <div className="p-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/45">Popular tags</p>
              <div className="flex flex-wrap gap-1.5">
                {popular.map((t) => (
                  <button key={t.id} type="button" onClick={() => addTag(t.name)} className="ds-chip gap-1">
                    <Hash size={13} strokeWidth={2} className="text-white/50" />
                    {t.name}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-white/40">Tip: type # to look for tags only.</p>
            </div>
          ) : rows.length === (tagOnly ? 0 : 1) ? (
            <>
              {!tagOnly && <Item row={rows[0]} active={cursor === 0} id={`${listId}-search`} onPick={pick} onHover={() => setCursor(0)} q={value.trim()} />}
              <p className="px-3 py-3 text-sm text-white/50">{tagOnly ? `No tags called “${q.trim()}” yet.` : "No tags, people or projects match. Search posts with Enter."}</p>
            </>
          ) : (
            rows.map((row, i) => {
              const head = i === 0 || rows[i - 1].kind !== row.kind ? { tag: "Tags", person: "People", project: "Projects", search: "" }[row.kind] : "";
              return (
                <div key={row.key}>
                  {head && <p className="px-3 pb-1 pt-2.5 text-xs font-semibold uppercase tracking-wide text-white/45">{head}</p>}
                  <Item row={row} active={cursor === i} id={`${listId}-${row.key}`} onPick={pick} onHover={() => setCursor(i)} q={value.trim()} />
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function Item({ row, active, id, onPick, onHover, q }: { row: Row; active: boolean; id: string; onPick: (r: Row) => void; onHover: () => void; q: string }) {
  const cls = twMerge("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors", active && "bg-blackLight");
  const props = { id, role: "option", "aria-selected": active, onMouseEnter: onHover, className: cls } as const;
  if (row.kind === "search")
    return (
      <button type="button" {...props} onClick={() => onPick(row)}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blackLight text-white/70">
          <Search size={16} strokeWidth={2} />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm text-white">
          Search for <span className="font-semibold">“{q}”</span>
        </span>
        <span className="hidden text-xs text-white/40 sm:inline">Enter</span>
      </button>
    );
  if (row.kind === "tag")
    return (
      <button type="button" {...props} onClick={() => onPick(row)}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blackLight text-white/60">
          <Hash size={16} strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-white">{row.tag.name}</span>
          <span className="block truncate text-xs text-white/50">
            {row.tag.posts} {row.tag.posts === 1 ? "post" : "posts"}
            {row.tag.followers ? ` · ${row.tag.followers} followers` : ""}
          </span>
        </span>
      </button>
    );
  if (row.kind === "person")
    return (
      <Link href={`/profile/${row.person.username}`} {...props} onClick={(e) => (e.preventDefault(), onPick(row))}>
        <Avatar src={avatarUrl(row.person.avatar_url)} alt="" size="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-white">{row.person.full_name || row.person.username}</span>
          <span className="block truncate text-xs text-white/50">
            @{row.person.username}
            {row.person.title ? ` · ${row.person.title}` : ""}
          </span>
        </span>
        <ArrowUpRight size={16} className="shrink-0 text-white/30" />
      </Link>
    );
  return (
    <Link href={`/project/${encodeURIComponent(row.project.name)}`} {...props} onClick={(e) => (e.preventDefault(), onPick(row))}>
      <ProjectIcon project={row.project} size="size-9" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-white">{row.project.name}</span>
        <span className="block truncate text-xs text-white/50">{row.project.description}</span>
      </span>
      <ArrowUpRight size={16} className="shrink-0 text-white/30" />
    </Link>
  );
}

// a project's icon, or its first letter when it has none (same picture path as the rail)
export function ProjectIcon({ project, size = "size-10" }: { project: { name: string; avatar_url?: string | null }; size?: string }) {
  const [broken, setBroken] = useState(false);
  const has = project.avatar_url && !String(project.avatar_url).includes("default.jpg") && !broken;
  return has ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={storageUrl("projects", `${project.name}/${project.avatar_url}`)} alt="" onError={() => setBroken(true)} className={twMerge(size, "shrink-0 rounded-lg bg-blackLight object-cover")} />
  ) : (
    <span className={twMerge(size, "flex shrink-0 items-center justify-center rounded-lg bg-blackLight text-sm font-bold text-white")}>{project.name[0]?.toUpperCase()}</span>
  );
}
