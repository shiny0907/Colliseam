"use client";
// Editing a post you wrote, on its own page (/post/[id]?edit=1). It looks like the composer: the same
// title, rich text, photo rows, type and tags, filled in with what the post says now.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { JSONContent } from "@tiptap/react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { updatePost } from "@/lib/api/posts/post";
import { useProfile, useUser } from "@/lib/store/zustand/user";
import { Avatar, avatarUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import type { PostCardData } from "@/ui/ds/PostCard";
import RichText from "./RichText";
import { fromMarkdown, isEmptyDoc, toMarkdown } from "./markdown";
import { PhotoRow, TagPicker, TypeMenu, readPhoto, uid, type Photo, type TagPick } from "./PostComposer";

const MAX_PHOTOS = 10;
type Block = { id: string; kind: "text"; doc: JSONContent | null } | { id: string; kind: "photos"; items: Photo[] };

// the post's blocks, with photos next to each other grouped into rows, and text between rows
function toBlocks(post: PostCardData): Block[] {
  const src = post.blocks?.length ? [...post.blocks].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)) : post.body ? [{ type: "text" as const, content: post.body }] : [];
  const out: Block[] = [];
  src.forEach((b) => {
    const last = out[out.length - 1];
    if (b.type === "image") {
      const photo: Photo = { id: uid(), src: b.content, w: 4, h: 3 };
      if (last?.kind === "photos") last.items.push(photo);
      else out.push({ id: uid(), kind: "photos", items: [photo] });
    } else if (last?.kind === "text") {
      last.doc = { type: "doc", content: [...(last.doc?.content || []), ...(fromMarkdown(b.content).content || [])] };
    } else out.push({ id: uid(), kind: "text", doc: fromMarkdown(b.content) });
  });
  if (out[0]?.kind !== "text") out.unshift({ id: uid(), kind: "text", doc: null });
  if (out[out.length - 1]?.kind !== "text") out.push({ id: uid(), kind: "text", doc: null });
  return out;
}

const snapshot = (title: string, type: string, blocks: Block[], tags: TagPick[]) =>
  JSON.stringify([title.trim(), type, blocks.map((b) => (b.kind === "text" ? toMarkdown(b.doc) : b.items.map((p) => p.src))), tags.map((t) => t.name.toLowerCase())]);

export default function PostEditor({ post, onDone }: { post: PostCardData; onDone: (saved: boolean) => void }) {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useUser();
  const { profile } = useProfile();
  const tagInputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const addTarget = useRef<string | null>(null);
  const [title, setTitle] = useState(post.title);
  const [type, setType] = useState(post.type || "Discussion");
  const [blocks, setBlocks] = useState<Block[]>(() => toBlocks(post));
  const [tags, setTags] = useState<TagPick[]>(() => (post.tags || []).map((name) => ({ name })));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const start = useRef(snapshot(post.title, post.type || "Discussion", toBlocks(post), (post.tags || []).map((name) => ({ name }))));
  // the snapshot above has new ids and no sizes, which it leaves out, so it compares fairly
  const changed = snapshot(title, type, blocks, tags) !== start.current;
  const photoCount = blocks.reduce((n, b) => n + (b.kind === "photos" ? b.items.length : 0), 0);
  const name = profile?.full_name || profile?.username || post.author.fullName || post.author.username;

  // the real size of photos already in the post, so the rows show them at their shape
  useEffect(() => {
    blocks.forEach((b) => {
      if (b.kind !== "photos") return;
      b.items.forEach((p) => {
        if (p.w !== 4 || p.h !== 3 || p.src.startsWith("data:")) return;
        const img = new Image();
        img.onload = () =>
          setBlocks((prev) =>
            prev.map((x) => (x.kind === "photos" ? { ...x, items: x.items.map((q) => (q.id === p.id ? { ...q, w: img.naturalWidth || 4, h: img.naturalHeight || 3 } : q)) } : x)),
          );
        img.src = p.src;
      });
    });
    // only once, for the photos the post came with
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // closing the tab with unsaved changes asks first
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const addPhotos = async (files: File[], target: string | null) => {
    const room = MAX_PHOTOS - photoCount;
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) return;
    if (room <= 0) return setError(`You can add up to ${MAX_PHOTOS} photos`);
    setError(images.length > room ? `Only the first ${room} photo${room === 1 ? "" : "s"} fit (${MAX_PHOTOS} max)` : "");
    const photos = (await Promise.all(images.slice(0, room).map(readPhoto))).filter(Boolean) as Photo[];
    if (!photos.length) return setError("Those files could not be read as photos");
    setBlocks((prev) => {
      const next = [...prev];
      const row = target ? next.findIndex((b) => b.id === target) : -1;
      if (row >= 0 && next[row].kind === "photos") {
        next[row] = { ...next[row], items: [...(next[row] as { items: Photo[] }).items, ...photos] } as Block;
        return next;
      }
      // a new row goes before the last, empty text block, or at the end
      const last = next[next.length - 1];
      const at = last?.kind === "text" && isEmptyDoc(last.doc) && next.length > 1 ? next.length - 1 : next.length;
      next.splice(at, 0, { id: uid(), kind: "photos", items: photos });
      if (next[at + 1]?.kind !== "text") next.splice(at + 1, 0, { id: uid(), kind: "text", doc: null });
      return next;
    });
  };

  const removePhoto = (rowId: string, photoId: string) =>
    setBlocks((prev) => {
      const next: Block[] = [];
      prev.forEach((b) => {
        if (b.id !== rowId || b.kind !== "photos") return void next.push(b);
        const items = b.items.filter((p) => p.id !== photoId);
        if (items.length) next.push({ ...b, items });
      });
      const merged: Block[] = [];
      next.forEach((b) => {
        const before = merged[merged.length - 1];
        if (before?.kind === "text" && b.kind === "text")
          merged[merged.length - 1] = {
            ...before,
            doc: isEmptyDoc(b.doc) ? before.doc : isEmptyDoc(before.doc) ? b.doc : { type: "doc", content: [...(before.doc?.content || []), ...(b.doc?.content || [])] },
          };
        else merged.push(b);
      });
      return merged.length ? merged : [{ id: uid(), kind: "text", doc: null }];
    });

  const save = async () => {
    if (busy) return;
    if (!title.trim()) return setError("Give your post a title");
    if (!tags.length) {
      setError("Add at least one tag so people can find it");
      return document.getElementById(tagInputId)?.focus();
    }
    if (!changed) return onDone(false);
    if (!user) return setError("Sign in to edit");
    setError("");
    setBusy(true);
    try {
      // new photos go to storage first
      const urls = new Map<string, string>();
      for (const b of blocks) {
        if (b.kind !== "photos") continue;
        for (const p of b.items) {
          if (!p.src.startsWith("data:")) continue;
          const mime = p.src.slice(5, p.src.indexOf(";"));
          const ext = mime.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
          const body = await (await fetch(p.src)).arrayBuffer();
          const path = `${user.id}/${Date.now()}-${uid()}.${ext}`;
          const { error: upErr } = await supabase.storage.from("posts").upload(path, body, { contentType: mime, upsert: false });
          if (upErr) throw new Error("A photo did not upload. Check your connection and try again.");
          urls.set(p.id, supabase.storage.from("posts").getPublicUrl(path).data.publicUrl);
        }
      }
      // tags: the ones that exist, and new ones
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
      const contentBlocks: { type: "text" | "image"; content: string; position: number }[] = [];
      blocks.forEach((b) => {
        if (b.kind === "text") {
          const md = toMarkdown(b.doc);
          if (md) contentBlocks.push({ type: "text", content: md, position: contentBlocks.length });
        } else b.items.forEach((p) => contentBlocks.push({ type: "image", content: urls.get(p.id) || p.src, position: contentBlocks.length }));
      });
      const ok = await updatePost({ postId: post.id, userId: user.id, title: title.trim(), type, tagIds, contentBlocks });
      if (!ok) throw new Error("Your changes did not save. Please try again.");
      start.current = snapshot(title, type, blocks, tags);
      toast.success("Post updated");
      onDone(true);
    } catch (e: any) {
      setError(e?.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const cancel = () => (changed ? setLeaving(true) : onDone(false));

  return (
    <div
      className="ds-card flex flex-col"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") (e.preventDefault(), save());
        if (e.key === "Escape" && !e.defaultPrevented && !(e.target as HTMLElement).closest("[role=listbox],[role=menu],[role=dialog]")) cancel();
      }}
    >
      <div className="flex flex-col gap-1 px-4 pt-4 md:px-6 md:pt-5">
        <div className="flex items-start gap-3">
          <Avatar src={avatarUrl(profile?.avatar_url || post.author.avatar)} alt={name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <span className="min-w-0 truncate text-[15px] font-semibold">{name}</span>
              <TypeMenu value={type} onChange={setType} />
              <span className="ml-auto shrink-0 rounded-full bg-[#4178E6]/15 px-2.5 py-1 text-xs font-semibold text-[#8FB4FF]">Editing</span>
            </div>
            <input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value.slice(0, 120));
                if (error) setError("");
              }}
              placeholder="Give your post a title"
              aria-label="Post title"
              autoFocus
              className="mt-1 w-full bg-transparent text-lg font-semibold leading-7 text-white outline-none placeholder:text-white/40"
            />
            <div className="mt-2 flex flex-col gap-3">
              {blocks.map((b, i) =>
                b.kind === "text" ? (
                  <RichText
                    key={b.id}
                    value={b.doc}
                    onChange={(doc) => setBlocks((prev) => prev.map((x) => (x.id === b.id ? { ...x, doc } : x)))}
                    placeholder={i === 0 ? "Say more: what you made, what you need help with, links..." : "Keep writing (optional)"}
                    onPasteFiles={(files) => addPhotos(files, null)}
                  />
                ) : (
                  <PhotoRow
                    key={b.id}
                    row={b}
                    onRemove={(pid) => removePhoto(b.id, pid)}
                    onAddMore={() => ((addTarget.current = b.id), fileRef.current?.click())}
                    full={photoCount >= MAX_PHOTOS}
                  />
                ),
              )}
              <TagPicker inputId={tagInputId} value={tags} onChange={(t) => (setTags(t), error && setError(""))} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-blackLighter py-3 pl-2 pr-4 md:pl-4 md:pr-6">
        <button
          type="button"
          onClick={() => ((addTarget.current = null), fileRef.current?.click())}
          disabled={photoCount >= MAX_PHOTOS}
          className="ds-icon-btn disabled:pointer-events-none disabled:text-white/30"
          aria-label="Add photos"
          title={photoCount >= MAX_PHOTOS ? `${MAX_PHOTOS} photos max` : "Add photos"}
        >
          <ImagePlus className="size-5" strokeWidth={1.75} />
        </button>
        {photoCount > 0 && <span className="text-xs font-medium tabular-nums text-white/45">{photoCount}/{MAX_PHOTOS}</span>}
        <div className="ml-auto flex min-w-0 items-center gap-3">
          {error && (
            <p role="alert" className="line-clamp-2 max-w-[260px] text-right text-sm font-medium text-[#FF8080]">
              {error}
            </p>
          )}
          <button type="button" onClick={cancel} className="ds-btn ds-btn-tertiary shrink-0">
            Cancel
          </button>
          <button type="button" onClick={save} disabled={busy} className="ds-btn ds-btn-primary min-w-[76px] shrink-0">
            {busy ? <Loader2 className="size-4 animate-spin" aria-label="Saving" /> : "Save"}
          </button>
        </div>
      </div>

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

      <Dialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title="Discard your changes?"
        footer={
          <>
            <button type="button" onClick={() => setLeaving(false)} className="ds-btn ds-btn-tertiary">
              Keep editing
            </button>
            <button type="button" onClick={() => onDone(false)} className="ds-btn ds-btn-danger">
              Discard
            </button>
          </>
        }
      >
        The post stays as it was before you started editing.
      </Dialog>
    </div>
  );
}
