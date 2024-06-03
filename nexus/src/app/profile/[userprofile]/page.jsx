import AboutUserCard from "@/app/profile/components/Aboutusercard";
import AchievementsCard from "@/app/profile/components/AchievementsCard";
import CoursesCard from "@/app/profile/components/Coursescard";
import LevelCard from "@/app/profile/components/Levelcard"; // Import the correct module for LevelCard component
import ProfileDNE from "./ProfileDNE";
import CommunitiesIn from "@/app/profile/components/CommunitiesIn";
import LeftPanel from "@/app/ui/components/leftpanel";
import BannerCard from "@/app/profile/components/bannerCard";
import BioCard from "@/app/profile/components/bioCard";
import { VisibilityProvider } from "@/app/ui/statemanagement/VisibilityContext";
import { createClient } from "@/utils/supabase/server";

export default async function ProfileDetails({ params }) {
  let profileExists = true;

  let userInfo = {
    fullname: "",
    username: "",
    aboutme: "",
    website: "",
    avatarUrl: "",
    bannerUrl: "",
    // optimizedUrl: ''
  };

  const supabase = createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  // const getProfile = useCallback(async () => {
  try {
    // setLoading(true)

    const { data, error, status } = await supabase
      .from("profiles")
      .select(`full_name, website, avatar_url, banner_url, aboutme`)
      .eq("username", params.userprofile)
      .single();

    if (error) profileExists = false;

    if (error && status !== 406) {
      throw error;
    }

    if (data) {
      userInfo.fullname = data.full_name;
      userInfo.username = params.userprofile;
      userInfo.aboutme = data.aboutme;
      userInfo.website = data.website;
      userInfo.avatarUrl = data.avatar_url;
      userInfo.bannerUrl = data.banner_url;
      // userInfo.optimizedUrl = supabaseLoader({ src: "bucket/" + data.avatar_url, width: 100, quality: 75 })
      console.log("User data loaded successfully!");
      for (let key in userInfo) {
        console.log(`${key}: ${userInfo[key]}`);
      }
    }
  } catch (error) {
    console.log("Error loading user data! " + error.message);
  }

  // Render profile details page
  return (
    <VisibilityProvider>
      <section className="flex relative top-[var(--header-height)]">
        <LeftPanel uid={user?.id} username={userInfo.username} />
        {profileExists ? (
          <div className="py-4 px-4 md:px-24 flex flex-col gap-4 w-full mx-auto">
            <BannerCard
              bannerUrl={userInfo.bannerUrl}
              username={userInfo.username}
              fullname={userInfo.fullname}
              avatarUrl={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${userInfo.avatarUrl}`}
            />
            <section className="flex gap-4">
              <BioCard
                name={userInfo.fullname}
                title={userInfo.aboutme.title}
                subtitle={userInfo.aboutme.subtitle}
                bio={userInfo.aboutme.bio}
                nexPoints="0"
                views="0"
                reached="0"
                answers="0"
                questions="0"
                skills={["Java", "CSS", "Web Design"]}
                availability="Part Time"
                hours={20}
                topCommunities={[{ name: "Java", icon: "" }]}
                connections={[{ name: "Discord", url: "https://discord.com" }]}
              />
              <div className="w-2/3 bg-componentBackground rounded-2xl">b</div>
            </section>
          </div>
        ) : (
          <div className="flex w-full h-full justify-center items-center">
            <ProfileDNE />
          </div>
        )}
      </section>
    </VisibilityProvider>
  );
}
