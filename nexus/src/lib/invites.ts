"use client";
// Project invite links: /invite/<code> opens the project's join form for whoever has the link.
// A project gets a code the first time someone who can manage it copies the link; making a new code
// (Settings > Joining) stops the old link from working.
import { createClient } from "@/utils/supabase/client";

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 16) || "join";

export const newInviteCode = (name: string) => `${slug(name)}-${Math.random().toString(36).slice(2, 7)}`;

export const inviteUrl = (code: string) => `${location.origin}/invite/${code}`;

/** Saves a fresh code for the project. Returns it, or null when you can't change the project. */
export async function resetInvite(projectId: number, name: string) {
  const code = newInviteCode(name);
  const { error } = await createClient().from("projects").update({ invite_code: code }).eq("id", projectId);
  return error ? null : code;
}

/** The project's invite link, making a code if it has none. Falls back to the plain project link. */
export async function inviteLink(projectId: number, name: string) {
  const { data } = await createClient().from("projects").select("invite_code").eq("id", projectId).maybeSingle();
  const code = (data as any)?.invite_code || (await resetInvite(projectId, name));
  return code ? inviteUrl(code) : `${location.origin}/project/${encodeURIComponent(name)}`;
}

/** Copies the invite link and says so. */
export async function copyInviteLink(projectId: number, name: string, toast: { success: (m: string) => void }) {
  const url = await inviteLink(projectId, name);
  await navigator.clipboard?.writeText(url);
  toast.success(url.includes("/invite/") ? "Invite link copied. It opens the join form for anyone you send it to." : "Link copied. Anyone with it can ask to join.");
}
