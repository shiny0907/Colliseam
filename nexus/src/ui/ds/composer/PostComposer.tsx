"use client";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { JSONContent } from "@tiptap/react";
import { formatDistanceToNowStrict } from "date-fns";
import { ArrowLeft, Check, ChevronDown, FileText, Hash, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useProfile, useUser } from "@/lib/store/zustand/user";
import { createPost } from "@/lib/api/posts/post";
import { Avatar, avatarUrl } from "@/ui/ds";
import RichText from "./RichText";
import { isEmptyDoc, toMarkdown } from "./markdown";
import { fetchTagCounts } from "@/lib/api/tagCounts";
import { notifyMentions } from "@/lib/social";

/* Figma "Create Post", one composer for every place a post is written
   (the Create button and the Community page):
   X / Drafts header, author, title, text with a formatting row, photo rows
   with "Add more", "+ Add tags" with search, and errors beside the Post button. */

export const POST_TYPES = ["Discussion", "Showcase", "Question", "Critique Help", "Tips & Tricks"] as const;
const TYPE_INFO: Record<string, string> = {
  Discussion: "Start a conversation",
  Showcase: "Show something you made",
  Question: "Ask the community",
  "Critique Help": "Get feedback on your work",
  "Tips & Tricks": "Share what you learned",
};
const MAX_PHOTOS = 10;
const MAX_TAGS = 5;
const DRAFTS_KEY = "colliseam:post-drafts";
export const POST_CREATED_EVENT = "colliseam:post-created";

export type Photo = { id: string; src: string; w: number; h: number };
type Block = { id: string; kind: "text"; doc: JSONContent | null } | { id: string; kind: "photos"; items: Photo[] };
export type TagPick = { id?: number | string; name: string };
type Draft = { id: string; title: string; type: string; blocks: Block[]; tags: TagPick[]; savedAt: string };
type TagRow = { id: number | string; name: string; num_posts?: number };

export const uid = () => Math.random().toString(36).slice(2, 10);
const textBlock = (): Block => ({ id: uid(), kind: "text", doc: null });

// Shrink big photos before upload (longest side 1600px). GIFs stay as they are so they keep moving.
export async function readPhoto(file: File): Promise<Photo | null> {
  const asDataUrl = (blob: Blob) =>
    new Promise<string>((ok, fail) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result));
      r.onerror = fail;
      r.readAsDataURL(blob);
    });
  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    if (file.type === "image/gif" || Math.max(width, height) <= 1600) {
      return { id: uid(), src: await asDataUrl(file), w: width, h: height };
    }
    const scale = 1600 / Math.max(width, height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return { id: uid(), src: canvas.toDataURL("image/jpeg", 0.86), w: canvas.width, h: canvas.height };
  } catch {
    return null;
  }
}

function loadDrafts(): Draft[] {
  try {
    return JSON.parse(localStorage.getItem(DRAFTS_KEY) || "[]");
  } catch {
    return [];
  }
}
function storeDrafts(list: Draft[]) {
  try {
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false; // storage full (photos are big)
  }
}

export default function PostComposer({ variant = "modal", onClose }: { variant?: "modal" | "inline"; onClose?: () => void }) {
  const router = useRouter();
  const supabase = createClient();
  const user = useUser((s) => s.user);
  const profile = useProfile((s) => s.profile) as any;
  const modal = variant === "modal";

  const [open, setOpen] = useState(modal); // the inline one starts folded
  const [view, setView] = useState<"compose" | "drafts" | "done">("compose");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<string>("Discussion");
  const [blocks, setBlocks] = useState<Block[]>([textBlock()]);
  const [tags, setTags] = useState<TagPick[]>([]);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [confirmClose, setConfirmClose] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "uploading" | "posting">("");
  const [dragging, setDragging] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const addTarget = useRef<string | null>(null); // which photo row "Add more" fills; null = a new row at the end

  useEffect(() => setDrafts(loadDrafts()), []);
  useEffect(() => {
    if (modal) setTimeout(() => titleRef.current?.focus(), 60);
  }, [modal]);

  const photoCount = blocks.reduce((n, b) => n + (b.kind === "photos" ? b.items.length : 0), 0);
  const hasContent = !!title.trim() || tags.length > 0 || photoCount > 0 || blocks.some((b) => b.kind === "text" && !isEmptyDoc(b.doc));
  const valid = !!title.trim() && tags.length > 0;
  const hint = !title.trim() && !tags.length ? "Add a title and a tag" : !title.trim() ? "Add a title" : !tags.length ? "Add a tag" : "";
  const tagInputId = useId();

  // ---------- reset / close ----------
  const reset = () => {
    setTitle("");
    setType("Discussion");
    setBlocks([textBlock()]);
    setTags([]);
    setDraftId(null);
    setError("");
    setConfirmClose(false);
    setView("compose");
  };
  const finish = () => {
    reset();
    if (modal) onClose?.();
    else setOpen(false);
  };
  const requestClose = () => {
    if (busy) return;
    if (view === "drafts") return setView("compose");
    if (view === "done" || !hasContent) return finish();
    setConfirmClose(true);
  };

  // Esc asks before throwing work away
  useEffect(() => {
    if (!modal && !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (confirmClose) return setConfirmClose(false);
      if (modal) {
        e.preventDefault();
        requestClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  // Lock the page behind the dialog
  useEffect(() => {
    if (!modal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [modal]);

  // ---------- drafts ----------
  const saveDraft = () => {
    const list = loadDrafts().filter((d) => d.id !== draftId);
    const draft: Draft = { id: draftId || uid(), title, type, blocks, tags, savedAt: new Date().toISOString() };
    if (!storeDrafts([draft, ...list].slice(0, 20))) {
      // too big with photos: keep the words, drop the photos
      const slim = { ...draft, blocks: draft.blocks.filter((b) => b.kind === "text") };
      storeDrafts([slim, ...list].slice(0, 20));
    }
    setDrafts(loadDrafts());
  };
  const openDraft = (d: Draft) => {
    if (hasContent && d.id !== draftId) saveDraft();
    setTitle(d.title);
    setType(d.type || "Discussion");
    setBlocks(d.blocks?.length ? d.blocks : [textBlock()]);
    setTags(d.tags || []);
    setDraftId(d.id);
    setError("");
    setView("compose");
  };
  const deleteDraft = (id: string) => {
    storeDrafts(loadDrafts().filter((d) => d.id !== id));
    setDrafts(loadDrafts());
    if (id === draftId) setDraftId(null);
  };

  // ---------- photos ----------
  const addPhotos = useCallback(
    async (files: File[], target: string | null, afterTextId?: string) => {
      const room = MAX_PHOTOS - photoCount;
      const images = files.filter((f) => f.type.startsWith("image/"));
      if (!images.length) return;
      if (room <= 0) return setError(`You can add up to ${MAX_PHOTOS} photos`);
      if (images.length > room) setError(`Only the first ${room} photo${room === 1 ? "" : "s"} fit (${MAX_PHOTOS} max)`);
      else setError("");
      const photos = (await Promise.all(images.slice(0, room).map(readPhoto))).filter(Boolean) as Photo[];
      if (!photos.length) return setError("Those files could not be read as photos");
      setBlocks((prev) => {
        const next = [...prev];
        const row = target ? next.findIndex((b) => b.id === target) : -1;
        if (row >= 0 && next[row].kind === "photos") {
          next[row] = { ...next[row], items: [...(next[row] as any).items, ...photos] } as Block;
          return next;
        }
        // a new row: after the given text block, or at the end; text always follows a row
        let at = afterTextId ? next.findIndex((b) => b.id === afterTextId) + 1 : next.length;
        if (!afterTextId) {
          const last = next[next.length - 1];
          if (last?.kind === "text" && isEmptyDoc(last.doc) && next.length > 1) at = next.length - 1;
        }
        const newRow: Block = { id: uid(), kind: "photos", items: photos };
        next.splice(at, 0, newRow);
        if (next[at + 1]?.kind !== "text") next.splice(at + 1, 0, textBlock());
        return next;
      });
    },
    [photoCount],
  );

  const removePhoto = (rowId: string, photoId: string) =>
    setBlocks((prev) => {
      const next: Block[] = [];
      prev.forEach((b) => {
        if (b.id !== rowId || b.kind !== "photos") return next.push(b);
        const items = b.items.filter((p) => p.id !== photoId);
        if (items.length) next.push({ ...b, items });
      });
      // join text blocks that now touch
      const merged: Block[] = [];
      next.forEach((b) => {
        const prevB = merged[merged.length - 1];
        if (prevB?.kind === "text" && b.kind === "text") {
          const a = prevB.doc?.content || [];
          const c = b.doc?.content || [];
          merged[merged.length - 1] = { ...prevB, doc: isEmptyDoc(b.doc) ? prevB.doc : isEmptyDoc(prevB.doc) ? b.doc : { type: "doc", content: [...a, ...c] } };
        } else merged.push(b);
      });
      return merged.length ? merged : [textBlock()];
    });

  const pickPhotos = (target: string | null) => {
    addTarget.current = target;
    fileRef.current?.click();
  };

  // ---------- submit ----------
  const submit = async () => {
    if (busy) return;
    if (hint) {
      setError(hint);
      if (!title.trim()) titleRef.current?.focus();
      else document.getElementById(tagInputId)?.focus();
      return;
    }
    if (!user) return setError("Sign in to post");
    setError("");
    try {
      // 1. photos go to storage first, the post keeps their links
      setBusy("uploading");
      const urls = new Map<string, string>();
      for (const b of blocks) {
        if (b.kind !== "photos") continue;
        for (const p of b.items) {
          if (!p.src.startsWith("data:")) {
            urls.set(p.id, p.src);
            continue;
          }
          const mime = p.src.slice(5, p.src.indexOf(";"));
          const ext = mime.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
          const body = await (await fetch(p.src)).arrayBuffer();
          const path = `${user.id}/${Date.now()}-${uid()}.${ext}`;
          const { error: upErr } = await supabase.storage.from("posts").upload(path, body, { contentType: mime, upsert: false });
          if (upErr) throw new Error("A photo did not upload. Check your connection and try again.");
          urls.set(p.id, supabase.storage.from("posts").getPublicUrl(path).data.publicUrl);
        }
      }

      // 2. tags: use the ones that exist, add new ones
      setBusy("posting");
      const tagIds: string[] = [];
      for (const t of tags) {
        if (t.id != null) {
          tagIds.push(String(t.id));
          continue;
        }
        const { data: found } = await supabase.from("tags").select("id").ilike("name", t.name).maybeSingle();
        if (found?.id != null) {
          tagIds.push(String(found.id));
          continue;
        }
        const { data: made, error: tagErr } = await supabase.from("tags").insert({ name: t.name }).select("id").single();
        if (tagErr || made?.id == null) throw new Error(`Could not add the tag “${t.name}”. Try one from the list.`);
        tagIds.push(String(made.id));
      }

      // 3. the post, its text and photos in order
      const contentBlocks: { type: "text" | "image"; content: string; position: number }[] = [];
      blocks.forEach((b) => {
        if (b.kind === "text") {
          const md = toMarkdown(b.doc);
          if (md) contentBlocks.push({ type: "text", content: md, position: contentBlocks.length });
        } else b.items.forEach((p) => contentBlocks.push({ type: "image", content: urls.get(p.id)!, position: contentBlocks.length }));
      });
      const postId = await createPost({ title: title.trim(), type, userId: user.id, tagIds, contentBlocks });
      if (!postId) throw new Error("The post did not go through. Please try again.");

      if (draftId) deleteDraft(draftId);
      // tell anyone @mentioned in the title or text
      const said = [title, ...contentBlocks.filter((c) => c.type === "text").map((c) => c.content)].join(" ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
      notifyMentions(said, { id: user.id, username: profile?.username || "Someone", avatar_url: profile?.avatar_url }, "a post", `/post/${postId}`).catch(() => 0);
      window.dispatchEvent(new CustomEvent(POST_CREATED_EVENT, { detail: { postId } }));
      router.refresh();
      if (modal) {
        reset();
        setView("done");
      } else finish();
    } catch (e: any) {
      setError(e?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy("");
    }
  };

  const name = profile?.full_name || profile?.username || "You";

  // ---------- parts ----------
  const header = modal && (
    <div className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-blackLighter px-3">
      <button type="button" onClick={requestClose} className="ds-icon-btn ds-icon-btn-sm justify-self-start" aria-label={view === "drafts" ? "Back" : "Close"}>
        {view === "drafts" ? <ArrowLeft className="size-[18px]" strokeWidth={1.75} /> : <X className="size-[18px]" strokeWidth={1.75} />}
      </button>
      <h2 className="text-base font-bold">{view === "drafts" ? "Drafts" : view === "done" ? "Posted" : draftId ? "Edit draft" : "New post"}</h2>
      {view === "compose" ? (
        <button type="button" onClick={() => setView("drafts")} className="justify-self-end rounded-full px-3 py-1.5 text-sm font-semibold text-white/70 transition-colors hover:bg-blackLight hover:text-white">
          Drafts{drafts.length ? <span className="ml-1.5 text-white/45">{drafts.length}</span> : null}
        </button>
      ) : (
        <span />
      )}
    </div>
  );

  const draftsView = (
    <div className="flex min-h-[280px] flex-col p-2">
      {!modal && (
        <div className="flex items-center gap-2 px-3 pb-2 pt-1">
          <button type="button" onClick={() => setView("compose")} className="ds-icon-btn ds-icon-btn-sm -ml-1.5" aria-label="Back">
            <ArrowLeft className="size-[18px]" strokeWidth={1.75} />
          </button>
          <h3 className="ds-h3">Drafts</h3>
        </div>
      )}
      {drafts.length ? (
        <ul className="flex flex-col gap-0.5">
          {drafts.map((d) => (
            <DraftRow key={d.id} draft={d} onOpen={() => openDraft(d)} onDelete={() => deleteDraft(d.id)} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blackLight text-white/60">
            <FileText className="size-5" strokeWidth={1.75} />
          </span>
          <p className="font-semibold">No drafts</p>
          <p className="mt-1 text-sm text-white/60">When you close a post you have started, you can save it here.</p>
        </div>
      )}
    </div>
  );

  const doneView = (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary text-white">
        <Check className="size-7" strokeWidth={2.25} />
      </span>
      <p className="ds-h2">Your post is live</p>
      <p className="mt-1 text-sm text-white/60">People in Community can see it now.</p>
      <div className="mt-6 flex gap-2">
        <button type="button" onClick={finish} className="ds-btn ds-btn-tertiary">
          Done
        </button>
        <button
          type="button"
          onClick={() => {
            finish();
            router.push("/community");
          }}
          className="ds-btn ds-btn-primary"
        >
          View in Community
        </button>
      </div>
    </div>
  );

  const composeView = (
    <>
      <div
        className={`relative flex flex-col ${modal ? "scroll min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-4" : open ? "px-4 pb-3 pt-4 md:px-6 md:pt-5" : "cursor-text px-4 py-3 md:px-5"}`}
        onClick={() => !open && titleRef.current?.focus()}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setDragging(true);
          }
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addPhotos(Array.from(e.dataTransfer.files), null);
        }}
      >
        {/* Author, like the finished post */}
        <div className={`flex gap-3 ${open || modal ? "items-start" : "items-center"}`}>
          <Avatar src={avatarUrl(profile?.avatar_url)} alt={name} size={open && !modal ? "lg" : "md"} />
          <div className="min-w-0 flex-1">
            {/* closed, it's one row: the prompt, then photo and Post on the right */}
            <div className={`flex min-w-0 items-center gap-2 ${open || modal ? "" : "hidden"}`}>
              <span className="min-w-0 truncate text-[15px] font-semibold">{name}</span>
              {open && <TypeMenu value={type} onChange={setType} />}
              {!modal && open && (
                <div className="-my-1.5 -mr-2 ml-auto flex shrink-0 items-center">
                  <button type="button" onClick={() => setView("drafts")} aria-label={`Drafts${drafts.length ? `, ${drafts.length}` : ""}`} className="flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-white/60 hover:bg-blackLight hover:text-white sm:px-3">
                    <FileText className="size-[18px] sm:hidden" strokeWidth={1.75} />
                    <span className="hidden sm:inline">Drafts</span>
                    {drafts.length ? <span className="text-white/40">{drafts.length}</span> : null}
                  </button>
                  <button type="button" onClick={requestClose} className="ds-icon-btn ds-icon-btn-sm" aria-label="Close">
                    <X className="size-[18px]" strokeWidth={1.75} />
                  </button>
                </div>
              )}
            </div>

            <input
              ref={titleRef}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value.slice(0, 120));
                if (error) setError("");
              }}
              onFocus={() => setOpen(true)}
              placeholder={open ? "Give your post a title" : "Share what you are building..."}
              aria-label="Post title"
              className={`w-full bg-transparent font-semibold text-white outline-none placeholder:font-semibold placeholder:text-white/40 ${open || modal ? "mt-1" : ""} ${open ? "text-lg leading-7" : "text-[15px] leading-6 placeholder:font-normal placeholder:text-white/45"}`}
            />

            {open && (
              <div className="mt-2 flex flex-col gap-3">
                {blocks.map((b, i) =>
                  b.kind === "text" ? (
                    <RichText
                      key={b.id}
                      value={b.doc}
                      onChange={(doc) => setBlocks((prev) => prev.map((x) => (x.id === b.id ? { ...x, doc } : x)))}
                      placeholder={i === 0 ? "Say more: what you made, what you need help with, links..." : "Keep writing (optional)"}
                      onPasteFiles={(files) => addPhotos(files, null, b.id)}
                    />
                  ) : (
                    <PhotoRow key={b.id} row={b} onRemove={(pid) => removePhoto(b.id, pid)} onAddMore={() => pickPhotos(b.id)} full={photoCount >= MAX_PHOTOS} />
                  ),
                )}
                <TagPicker inputId={tagInputId} value={tags} onChange={(t) => (setTags(t), error && setError(""))} />
              </div>
            )}
          </div>
          {!open && !modal && (
            <div className="-mr-1 flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(true);
                  pickPhotos(null);
                }}
                className="ds-icon-btn ds-icon-btn-md"
                aria-label="Add photos"
                title="Add photos"
              >
                <ImagePlus className="size-5" strokeWidth={1.75} />
              </button>
              <span className="ds-btn ds-btn-tertiary pointer-events-none text-white/50">Post</span>
            </div>
          )}
        </div>

        {dragging && (
          <div className="pointer-events-none absolute inset-2 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-[#0F1A30] text-sm font-semibold text-[#8FB4FF]">
            Drop photos to add them
          </div>
        )}
      </div>

      {open && (
        <div className={`flex shrink-0 items-center gap-3 border-t border-blackLighter py-3 ${modal ? "pl-3 pr-5" : "pl-2 pr-4 md:pl-4 md:pr-6"}`}>
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => pickPhotos(null)}
              disabled={photoCount >= MAX_PHOTOS}
              className="ds-icon-btn disabled:pointer-events-none disabled:text-white/30"
              aria-label="Add photos"
              title={photoCount >= MAX_PHOTOS ? `${MAX_PHOTOS} photos max` : "Add photos"}
            >
              <ImagePlus className="size-5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => document.getElementById(tagInputId)?.focus()}
              disabled={tags.length >= MAX_TAGS}
              className="ds-icon-btn disabled:pointer-events-none disabled:text-white/30"
              aria-label="Add tags"
              title={tags.length >= MAX_TAGS ? `${MAX_TAGS} tags max` : "Add tags"}
            >
              <Hash className="size-5" strokeWidth={1.75} />
            </button>
            {photoCount > 0 && <span className="ml-1 text-xs font-medium tabular-nums text-white/45">{photoCount}/{MAX_PHOTOS}</span>}
          </div>
          <div className="ml-auto flex min-w-0 items-center gap-3">
            {(error || hint) && (
              <p role={error ? "alert" : undefined} className={`line-clamp-2 max-w-[280px] text-right text-sm ${error ? "font-medium text-[#FF8080]" : "text-white/45"}`}>
                {error || hint}
              </p>
            )}
            <button
              type="button"
              onClick={submit}
              disabled={!!busy}
              aria-disabled={!valid}
              className={`ds-btn min-w-[84px] shrink-0 ${valid ? "ds-btn-primary" : "cursor-default bg-[#262626] text-[#737373] hover:bg-[#262626]"}`}
            >
              {busy ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {busy === "uploading" ? "Uploading" : "Posting"}
                </>
              ) : (
                "Post"
              )}
            </button>
          </div>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          addPhotos(Array.from(e.target.files || []), addTarget.current);
          e.target.value = "";
        }}
      />
    </>
  );

  const confirm = confirmClose && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-6" onMouseDown={(e) => e.target === e.currentTarget && setConfirmClose(false)}>
      <div className="ds-dialog ds-panel-in w-full max-w-[320px] p-5 text-center" role="alertdialog" aria-labelledby="draft-q">
        <p id="draft-q" className="ds-h3">
          Save this post as a draft?
        </p>
        <p className="mt-1 text-sm text-white/60">You can finish it later from Drafts.</p>
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => {
              saveDraft();
              finish();
            }}
            className="ds-btn ds-btn-primary ds-btn-block"
          >
            Save draft
          </button>
          <button type="button" onClick={finish} className="ds-btn ds-btn-ghost ds-btn-block text-[#FF8080] hover:bg-danger/10 hover:text-[#FF8080]">
            Don&apos;t save
          </button>
          <button type="button" onClick={() => setConfirmClose(false)} className="ds-btn ds-btn-ghost ds-btn-block">
            Keep editing
          </button>
        </div>
      </div>
    </div>
  );

  const body = view === "drafts" ? draftsView : view === "done" ? doneView : composeView;

  if (!modal) {
    return (
      <section className="ds-card relative overflow-visible text-white" aria-label="Write a post">
        {body}
        {confirm}
      </section>
    );
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-stretch justify-center bg-black/70 md:items-start md:p-6 md:pt-[8vh]" onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="New post"
        className="ds-panel-in relative flex max-h-full w-full flex-col overflow-hidden bg-[#151515] text-white md:max-h-[84vh] md:max-w-[620px] md:rounded-2xl md:border md:border-blackLighter md:shadow-2xl"
      >
        {header}
        {body}
        {confirm}
      </div>
    </div>
  );
}

// ---------- photo row: one row of photos you can scroll, each with a remove button ----------
export function PhotoRow({ row, onRemove, onAddMore, full }: { row: { id: string; items: Photo[] }; onRemove: (id: string) => void; onAddMore: () => void; full: boolean }) {
  const single = row.items.length === 1;
  return (
    <div className="flex flex-col gap-2">
      <div className={`scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 ${single ? "" : "snap-x"}`}>
        {row.items.map((p) => (
          <div
            key={p.id}
            className={`relative shrink-0 snap-start overflow-hidden rounded-xl border border-blackLighter bg-blackLight ${single ? "max-h-[360px] max-w-full" : "h-[200px]"}`}
            style={single ? { aspectRatio: `${p.w} / ${p.h}`, width: `min(100%, ${Math.round((360 * p.w) / p.h)}px)` } : { width: Math.min(320, Math.max(120, Math.round((200 * p.w) / p.h))) }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt="" className="size-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(p.id)}
              aria-label="Remove photo"
              title="Remove photo"
              className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-[#111] text-white ring-1 ring-white/15 transition-colors hover:bg-black"
            >
              <X className="size-4" strokeWidth={2} />
            </button>
          </div>
        ))}
      </div>
      {!full && (
        <button
          type="button"
          onClick={onAddMore}
          className="-ml-2 flex h-8 items-center gap-1.5 self-start rounded-full px-2 text-sm font-semibold text-white/60 transition-colors hover:bg-blackLight hover:text-white"
        >
          <Plus className="size-4" strokeWidth={2} />
          Add more
        </button>
      )}
    </div>
  );
}

// ---------- drafts list row ----------
function DraftRow({ draft, onOpen, onDelete }: { draft: Draft; onOpen: () => void; onDelete: () => void }) {
  const [asking, setAsking] = useState(false);
  const text = draft.blocks
    .filter((b) => b.kind === "text")
    .map((b) => toMarkdown((b as any).doc))
    .join(" ")
    .replace(/[*_~`[\]()]/g, "");
  const photos = draft.blocks.reduce((n, b) => n + (b.kind === "photos" ? b.items.length : 0), 0);
  const thumb = draft.blocks.find((b) => b.kind === "photos") as { items: Photo[] } | undefined;
  return (
    <li className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-blackLight">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb.items[0].src} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
        ) : (
          <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-blackLight text-white/50 group-hover:bg-blackLighter">
            <FileText className="size-5" strokeWidth={1.75} />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{draft.title || "Untitled post"}</span>
          <span className="block truncate text-sm text-white/55">{text || (photos ? `${photos} photo${photos === 1 ? "" : "s"}` : "No text yet")}</span>
          <span className="mt-0.5 block text-xs text-white/40">Saved {formatDistanceToNowStrict(new Date(draft.savedAt))} ago</span>
        </span>
      </button>
      {asking ? (
        <span className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={onDelete} className="ds-btn ds-btn-danger ds-btn-sm">
            Delete
          </button>
          <button type="button" onClick={() => setAsking(false)} className="ds-btn ds-btn-ghost ds-btn-sm">
            Keep
          </button>
        </span>
      ) : (
        <button type="button" onClick={() => setAsking(true)} className="ds-icon-btn ds-icon-btn-sm shrink-0 opacity-0 focus:opacity-100 group-hover:opacity-100" aria-label="Delete draft">
          <Trash2 className="size-4" strokeWidth={1.75} />
        </button>
      )}
    </li>
  );
}

// ---------- menus that float over the dialog (fixed, so its scroll area never cuts them off) ----------
function useFloating(open: boolean, anchor: React.RefObject<HTMLElement | null>, height: number, width: number) {
  const [style, setStyle] = useState<React.CSSProperties>({ position: "fixed", visibility: "hidden" });
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8));
      const below = window.innerHeight - r.bottom;
      const down = below >= height + 16 || below >= r.top;
      setStyle(down ? { position: "fixed", left, top: r.bottom + 8, width } : { position: "fixed", left, bottom: window.innerHeight - r.top + 8, width });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, height, width, anchor]);
  return style;
}

const menuPanel = "ds-panel-in z-[95] overflow-hidden rounded-xl border border-blackLighter bg-[#1C1C1C] p-1 shadow-2xl";
const menuRow = (active: boolean) => `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${active ? "bg-blackLight" : ""}`;

// ---------- post type: a chip that opens a dark menu (the browser's own menu is white) ----------
export function TypeMenu({ value, onChange }: { value: string; onChange: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const style = useFloating(open, chip, 280, 264);

  useEffect(() => {
    if (!open) return;
    setCursor(Math.max(0, POST_TYPES.indexOf(value as any)));
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const pick = (t: string) => {
    onChange(t);
    setOpen(false);
    chip.current?.focus();
  };

  return (
    <div
      ref={box}
      onKeyDown={(e) => {
        if (!open) {
          if (e.key === "ArrowDown") (e.preventDefault(), setOpen(true));
          return;
        }
        if (e.key === "ArrowDown") (e.preventDefault(), setCursor((c) => (c + 1) % POST_TYPES.length));
        if (e.key === "ArrowUp") (e.preventDefault(), setCursor((c) => (c - 1 + POST_TYPES.length) % POST_TYPES.length));
        if (e.key === "Enter") (e.preventDefault(), pick(POST_TYPES[cursor]));
        if (e.key === "Escape" || e.key === "Tab") {
          if (e.key === "Escape") e.preventDefault();
          setOpen(false);
        }
      }}
    >
      <button
        ref={chip}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Post type: ${value}`}
        className={`ds-chip gap-1 pr-2 transition-colors hover:bg-blackLighter ${open ? "bg-blackLighter" : ""}`}
      >
        {value}
        <ChevronDown className={`size-3.5 text-white/60 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={2} />
      </button>
      {open && (
        <div role="listbox" aria-label="Post type" style={style} className={menuPanel}>
          {POST_TYPES.map((t, i) => (
            <button key={t} type="button" role="option" aria-selected={t === value} onMouseEnter={() => setCursor(i)} onClick={() => pick(t)} className={menuRow(i === cursor)}>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-white">{t}</span>
                <span className="block text-xs text-white/50">{TYPE_INFO[t]}</span>
              </span>
              {t === value && <Check className="size-4 shrink-0 text-[#8FB4FF]" strokeWidth={2.25} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- tags: a "# Add tags" line under the text, chips as you pick, a search with post counts ----------
export function TagPicker({ inputId, value, onChange }: { inputId: string; value: TagPick[]; onChange: (t: TagPick[]) => void }) {
  const supabase = createClient();
  const [focused, setFocused] = useState(false);
  const [q, setQ] = useState("");
  const [all, setAll] = useState<TagRow[]>([]);
  const [cursor, setCursor] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const full = value.length >= MAX_TAGS;
  const menuOpen = focused && !full;
  const style = useFloating(menuOpen, boxRef, 300, 300);

  useEffect(() => {
    if (!menuOpen || all.length) return;
    fetchTagCounts(supabase).then(setAll);
  }, [menuOpen]);

  const chosen = new Set(value.map((t) => t.name.toLowerCase()));
  const term = q.trim().replace(/^#/, "");
  const options = useMemo(() => {
    const list = all.filter((t) => !chosen.has(t.name.toLowerCase()) && (!term || t.name.toLowerCase().includes(term.toLowerCase())));
    // names that start with the search first
    list.sort((a, b) => Number(b.name.toLowerCase().startsWith(term.toLowerCase())) - Number(a.name.toLowerCase().startsWith(term.toLowerCase())));
    return list.slice(0, 6);
  }, [all, term, value]);
  const exact = all.some((t) => t.name.toLowerCase() === term.toLowerCase()) || chosen.has(term.toLowerCase());
  const canCreate = term.length >= 2 && term.length <= 24 && !exact;
  const rows = [...options.map((t) => ({ key: String(t.id), tag: t as TagRow | null, label: t.name })), ...(canCreate ? [{ key: "new", tag: null, label: term }] : [])];

  useEffect(() => setCursor(0), [q]);

  const add = (row: { tag: TagRow | null; label: string }) => {
    if (full) return;
    onChange([...value, row.tag ? { id: row.tag.id, name: row.tag.name } : { name: row.label }]);
    setQ("");
  };

  return (
    <div
      ref={boxRef}
      onMouseDown={(e) => {
        // a click on the empty part of the line goes to the input
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.hash) (e.preventDefault(), inputRef.current?.focus());
      }}
      className="flex min-h-8 cursor-text flex-wrap items-center gap-1.5"
    >
      <Hash data-hash="1" className={`size-[18px] shrink-0 transition-colors ${focused ? "text-[#8FB4FF]" : "text-white/40"}`} strokeWidth={1.75} />
      {value.map((t) => (
        <span key={t.name} className="ds-tag cursor-default pr-1">
          {t.name}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onChange(value.filter((x) => x.name !== t.name))}
            className="flex size-4 items-center justify-center rounded-full text-[#8FB4FF] hover:bg-primary hover:text-white"
            aria-label={`Remove ${t.name}`}
          >
            <X className="size-3" strokeWidth={2.25} />
          </button>
        </span>
      ))}

      {full ? (
        <span className="text-sm text-white/45">{MAX_TAGS} tags max</span>
      ) : (
        <input
          id={inputId}
          ref={inputRef}
          value={q}
          onFocus={() => setFocused(true)}
          onBlur={() => (setFocused(false), setQ(""))}
          onChange={(e) => setQ(e.target.value.replace(/,/g, ""))}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") (e.preventDefault(), setCursor((c) => Math.min(c + 1, rows.length - 1)));
            if (e.key === "ArrowUp") (e.preventDefault(), setCursor((c) => Math.max(c - 1, 0)));
            if ((e.key === "Enter" || e.key === ",") && rows[cursor]) (e.preventDefault(), add(rows[cursor]));
            if (e.key === "Enter") e.preventDefault();
            if (e.key === "Backspace" && !q && value.length) onChange(value.slice(0, -1));
            if (e.key === "Escape") (e.preventDefault(), inputRef.current?.blur());
          }}
          placeholder={value.length ? "Add another" : "Add tags"}
          aria-label="Add tags"
          aria-autocomplete="list"
          className="h-8 min-w-[110px] flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/40"
        />
      )}

      {menuOpen && (
        <div role="listbox" aria-label="Tags" style={style} className={menuPanel} onMouseDown={(e) => e.preventDefault()}>
          {!term && rows.length > 0 && <p className="px-3 pb-1 pt-2 text-xs font-semibold text-white/45">Popular tags</p>}
          {rows.length ? (
            rows.map((r, i) => (
              <button key={r.key} type="button" role="option" aria-selected={i === cursor} onMouseEnter={() => setCursor(i)} onClick={() => add(r)} className={menuRow(i === cursor)}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-white">{r.tag ? r.label : `Create “${r.label}”`}</span>
                  <span className="block text-xs text-white/50">{r.tag ? `${(r.tag.num_posts || 0).toLocaleString()} post${r.tag.num_posts === 1 ? "" : "s"}` : "New tag"}</span>
                </span>
                {!r.tag && <Plus className="size-4 shrink-0 text-white/60" />}
              </button>
            ))
          ) : (
            <p className="px-3 py-2.5 text-sm text-white/50">{!all.length ? "Loading tags..." : term.length === 1 ? "Keep typing to make a new tag" : "Type to search or make a tag"}</p>
          )}
        </div>
      )}
    </div>
  );
}
