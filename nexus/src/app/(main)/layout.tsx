import { createClient } from "@/utils/supabase/server";
import React from "react";
import LeftPanel from "./ui/components/leftpanel";
import LoginModal from "../../ui/components/auth/LoginModal";
import InitUser from "@/lib/store/initialize/InitUser";
import TabNavigationWrapper from "@/ui/components/global/TabNavigationWrapper";
import { User } from "@supabase/supabase-js";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colliseam",
  description: "Colliseam | Home",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", user?.id!).single();

  const defaultTabs = [{ label: "Home", href: "/home" }];

  return (
    <div className="relative flex h-[100dvh] flex-col md:flex-row">
      <LeftPanel uuid={user?.id} avatarUrl={data?.avatar_url} username={data?.username} fullName={data?.full_name} />
      <main className="app-main flex min-w-0 flex-1 flex-col overflow-hidden pb-16 pt-14 md:pb-0 md:pt-0">
        {/* <TabNavigationWrapper defaultTabs={defaultTabs} /> */}
        <div className="custom-scrollbar flex-1 overflow-y-auto">{children}</div>
      </main>
      {/* @ts-expect-error */}
      <InitUser user={user as User} profile={data} />
      <LoginModal isSignedIn={!!user} />
    </div>
  );
}
