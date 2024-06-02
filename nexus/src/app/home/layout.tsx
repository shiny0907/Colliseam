import { Metadata } from "next";
import ProfileQuickLinks from "@/app/home/components/prflqlinks";
import { createClient } from "@/utils/supabase/server";

import RightPanel from "@/app/home/components/rightpanel";
import { VisibilityProvider } from "@/app/home/statemanagement/VisibilityContext";

export const metadata: Metadata = {
  title: "Nexus | Home",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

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
    <>
      <VisibilityProvider>
        <div className="h-auto md:flex md:flex-row bg-[#EAEBED] relative top-[var(--header-height)]">
          <div className="hidden md:flex md:w-60 flex-shrink-0">
            <ProfileQuickLinks uid={userInfo.userId} url={userInfo.avatarUrl} username={userInfo.username} />
          </div>

          <div className="flex flex-grow justify-center">
            <div className="h-max px-[5%] md:px-4 overflow-x-hidden w-full max-w-[750px] md:w-4/5">{children}</div>

            <div className="right-0 hidden md:flex flex-shrink max-w-80 justify-center">
              <RightPanel />
            </div>
          </div>
        </div>
      </VisibilityProvider>
    </>
  );
}
