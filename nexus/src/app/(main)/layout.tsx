import { createClient } from "@/utils/supabase/server";
// import { VisibilityProvider } from "./ui/statemanagement/VisibilityContext";
// import { GlobalStateProvider } from "./ui/statemanagement/GlobalContext";
import React from "react";
import LeftPanel from "./ui/components/leftpanel";
import LoginModal from "../../ui/components/auth/LoginModal";
import InitUser from "@/lib/store/initialize/InitUser";
import TabNavigation from "@/ui/components/global/TabNavigation";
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

  try {
    console.log("Username is: " + data?.username);
    if (error) {
      throw error;
    }

    if (user) {
      console.log("User id is: " + user?.id);
      console.log("User avatar url is: " + data?.avatar_url);
    }
  } catch (error) {
    console.log("Error loading user data! " + (error as Error).message);
  }

  const defaultTabs = [{ label: "Home", href: "/home" }];

  return (
    <div className="relative flex h-screen md:flex md:flex-row">
      <LeftPanel uuid={user?.id} avatarUrl={data?.avatar_url} username={data?.username} fullName={data?.full_name} />
      <div className="flex w-full flex-col overflow-hidden">
        <TabNavigation className="sticky top-0" tabs={defaultTabs} />
        <div className="custom-scrollbar flex-1 overflow-y-auto">{children}</div>
      </div>
      {/* @ts-expect-error */}
      <InitUser user={user as User} profile={data} />
      <LoginModal isSignedIn={!!user} />
    </div>
  );
}
