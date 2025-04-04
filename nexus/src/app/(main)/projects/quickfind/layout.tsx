import { Metadata } from "next";
import QuickFindSideNav from "@/app/(main)/projects/quickfind/components/QuickFindSideNav";
import { createClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Colliseam | QuickFind",
  description: "Colliseam - A place where developers and designers unite. Find your next collaborator using QuickFind.",
};

async function checkInstallationID(user_id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("github_installations").select("id").eq("user_id", user_id).single();
  if (error) {
    console.error("Error checking installation ID:", error);
    return false;
  }
  return true;
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const githubAuthorized = await checkInstallationID(user?.id!);
  return (
    <div className="flex min-h-screen w-full">
      <div className="top-0">
        <QuickFindSideNav />
      </div>
      <div className="flex-grow">{children}</div>
    </div>
  );
}
