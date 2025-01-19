"use server";
import { createClient } from "@/utils/supabase/server";
import { VisibilityProvider } from "./ui/statemanagement/VisibilityContext";
import { GlobalStateProvider } from "./ui/statemanagement/GlobalContext";
import React from "react";
import LeftPanel from "./ui/components/leftpanel";
import LoginModal from "./ui/components/LoginModal";
import { Toaster } from "@/components/ui/sonner";
import InitUser from "@/lib/store/InitUser";
import { User } from "@supabase/supabase-js";
import { ProfileState } from "@/lib/store/user";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();

  const userInfo = {
    email: "",
    username: "",
    userId: "",
    avatarUrl: "",
  };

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

  return (
    <VisibilityProvider>
      <GlobalStateProvider>
        <div className="relative flex md:flex md:flex-row">
          <LeftPanel uuid={user?.id} avatarUrl={data?.avatar_url} username={data?.username} fullName={data?.full_name} />
          {children}
          <Toaster position="top-center" />
          {/* @ts-expect-error */}
          <InitUser user={user as User} profile={data} />
          <LoginModal isSignedIn={!!user} />
        </div>
      </GlobalStateProvider>
    </VisibilityProvider>
  );
}
