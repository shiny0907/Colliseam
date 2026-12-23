import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Link2Off } from "lucide-react";
import { createClient } from "@/utils/supabase/server";

type Props = { params: Promise<{ code: string }> };

export const metadata: Metadata = { title: "Colliseam | Project invite" };

// An invite link (/invite/<code>) from a project's team. It opens the project page with the join form
// up. People who aren't signed in log in first and come back here.
export default async function InvitePage({ params }: Props) {
  const code = decodeURIComponent((await params).code);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/invite/${code}`)}`);

  const { data: project } = await supabase.from("projects").select("name").eq("invite_code", code).maybeSingle();
  if (project) redirect(`/project/${encodeURIComponent(project.name)}?invite=${encodeURIComponent(code)}`);

  return (
    <div className="flex w-full flex-col items-center justify-center px-6 py-24 text-center text-white">
      <Link2Off size={40} strokeWidth={1.5} className="mb-4 text-white/30" />
      <h1 className="ds-h2">This invite link doesn&apos;t work anymore</h1>
      <p className="mt-2 max-w-md text-sm text-white/60">The team may have made a new one. Ask whoever sent it for a fresh link, or look for the project on Explore.</p>
      <div className="mt-6 flex gap-2">
        <Link href="/projects/discover" className="ds-btn ds-btn-primary">
          Find projects
        </Link>
      </div>
    </div>
  );
}
