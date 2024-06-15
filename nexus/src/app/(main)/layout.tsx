"use server";

import { createClient } from "@/utils/supabase/server";
import { VisibilityProvider } from "./ui/statemanagement/VisibilityContext";

import LeftPanel from "./ui/components/leftpanel";
import Navbar from "../ui/components/Navbar";
import CreatePost from "./ui/functionality/createpost";
import CreateCommunity from "./ui/functionality/createcommunity";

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
    error,
  } = await supabase.auth.getUser();
  if (user) {
    userInfo.email = user?.email || "";
  }

  try {
    const { data, error, status } = await supabase.from("profiles").select(`username, avatar_url`).eq("id", user?.id).single();
    console.log("User ID is: " + user?.id);
    if (error && status !== 406) {
      throw error;
    }

    if (user) {
      console.log("User id is: " + user?.id);
      userInfo.userId = user?.id;
      userInfo.avatarUrl = data?.avatar_url;
      userInfo.username = data?.username;
    }
  } catch (error) {
    console.log("Error loading user data! " + (error as Error).message);
  }

  return (
    <VisibilityProvider>
      <Navbar position="fixed" />
      <div className="h-auto md:flex md:flex-row relative bg-[#f2f2f2] top-[var(--header-height)]">
        <LeftPanel />
        {children}
      </div>
    </VisibilityProvider>
  );
}
