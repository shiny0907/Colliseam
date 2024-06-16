"use server";

import { createClient } from "@/utils/supabase/server";
import { VisibilityProvider } from "./ui/statemanagement/VisibilityContext";
import Image from "next/image";

import LeftPanel from "./ui/components/leftpanel";
import Navbar from "../ui/components/Navbar";
import LeftPnlPFP from "./ui/components/panelsections/leftpnl-pfp";

import NexusLogo from '../../../public/nexusbrand/nexuslogo.svg'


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
  if (user) {
    userInfo.email = user?.email || "";
  }
  const { data, error, status } = await supabase.from("profiles").select(`username, avatar_url`).eq("id", user?.id).single();

  try {
    console.log("Username is: " + data?.username);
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
      {/* <Navbar position="fixed" /> */}
      <div className="h-auto md:flex md:flex-row relative bg-[#f2f2f2] ">
        <div className="flex flex-col h-[var(--screen-height)] sticky top-0">
          <div className="pb-2 py-4 pl-4 pr-2 bg-[#fff] ">          
            <Image src={NexusLogo} width={215} height={190} alt="" />
          </div>
          <LeftPanel uuid={user?.id} avatar_url={data?.avatar_url} username={data?.username} />
        </div>
        
        {children}
      </div>
    </VisibilityProvider>
  );
}
