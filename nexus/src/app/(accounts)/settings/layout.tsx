import { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";

import LeftPanel from "@/app/(main)/ui/components/leftpanel";
import { GlobalStateProvider } from "@/app/(main)/ui/statemanagement/GlobalContext";
import Sidenav from "@/app/(accounts)/settings/components/Sidenav";

export const metadata: Metadata = {
  title: "Colliseam | Settings",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  const { data, error, status } = await supabase.from("profiles").select(`username, avatar_url, full_name`).eq("id", user?.id!).single();

  try {
    console.log("Username is: " + data?.username);
    if (error && status !== 406) {
      throw error;
    }
  } catch (error) {
    console.log("Error loading user data! " + (error as Error).message);
  }

  return (
    // <GlobalStateProvider>
    <div className="relative flex h-[100dvh] flex-col text-white md:flex-row">
      <LeftPanel uuid={user?.id} avatarUrl={data?.avatar_url} username={data?.username} fullName={data?.full_name} />

      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto pb-16 pt-14 md:flex-row md:pb-0 md:pt-0">
        <Sidenav />
        <div className="min-w-0 flex-1">{children}</div>
      </main>
    </div>
    // </GlobalStateProvider>
  );
}
