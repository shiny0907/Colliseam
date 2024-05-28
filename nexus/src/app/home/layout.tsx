import { Metadata } from "next";
import ProfileQuickLinks from "@/app/home/components/prflqlinks";
import { createClient } from "@/utils/supabase/server";
import { AlergiaWideBold } from "@/utils/fonts/font";
import { AlbulaRegular } from "@/utils/fonts/font";
import { AlbulaPro } from "@/utils/fonts/font";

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
                <div className="min-h-screen md:flex md:flex-row overflow-x-hidden bg-[#EAEBED] mt-[1px]">
                    <div className="hidden md:flex w-[15%]">
                        <ProfileQuickLinks uid={userInfo.userId} url={userInfo.avatarUrl} username={userInfo.username} />
                    </div>

                    {/* Mobile Navbar */}
                    {/* <div className="flex md:hidden md:flex-none md:w-64 ">
          <SideNav/>
        </div> */}

                    <div className=" px-24 overflow-x-hidden flex-grow w-full">{children}</div>

                    <div className="hidden pt-10 md:flex md:justify-end w-[23%] mr-6">
                        <RightPanel />
                    </div>
                </div>
            </VisibilityProvider>
        </>
    );
}
