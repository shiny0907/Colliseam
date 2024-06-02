import AboutUserCard from "@/app/profile/components/Aboutusercard";
import AchievementsCard from "@/app/profile/components/AchievementsCard";
import CoursesCard from "@/app/profile/components/Coursescard";
import LevelCard from "@/app/profile/components/Levelcard"; // Import the correct module for LevelCard component
import ProfileDNE from "./ProfileDNE";
import CommunitiesIn from "@/app/profile/components/CommunitiesIn";
import LeftPanel from "@/app/ui/components/leftpanel";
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
      .select(`full_name, username, website, avatar_url, aboutme`)
      .eq("id", user?.id)
      .single();

    if (error && status !== 406) {
      throw error;
    }

    if (data) {
      userInfo.fullname = data.full_name;
      userInfo.username = data.username;
      userInfo.aboutme = data.aboutme;
      userInfo.website = data.website;
      userInfo.avatarUrl = data.avatar_url;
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
        <div className="p-4 flex flex-col gap-4 w-full max-w-[1000px] mx-auto">
          <section className="w-full rounded h-64 bg-red-400"></section>
          <section className="flex gap-4">
            <div className="w-1/3 bg-componentBackground rounded">d</div>
            <div className="w-2/3 bg-componentBackground rounded">b</div>
          </section>
        </div>
      </section>
    </VisibilityProvider>
  );
}
