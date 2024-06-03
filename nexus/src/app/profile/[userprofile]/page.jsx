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
    connections: [],
    top3Communities: [],
    postIDs: [],
    skills: [],
    availability: "",
    hours: 0,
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
      .select(`full_name, website, avatar_url, banner_url, aboutme, connections, list_posts, comm_in, skills, availability`)
      .eq("username", params.userprofile)
      .single();

    if (error) {
      console.log("Error fetching user data: ", error.message);
      profileExists = false;
    }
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
      userInfo.connections = data.connections;
      userInfo.postIDs = data.list_posts;
      userInfo.skills = data.skills;

      if (data.availability) {
        userInfo.availability = data.availability.role;
        userInfo.hours = data.availability.hours;
      }

      if (data.comm_in) {
        data.comm_in.sort((a, b) => b.posts - a.posts);
        const top3CommunityIDs = data.comm_in.slice(0, 3);
        for (let i = 0; i < top3CommunityIDs.length; i++) {
          const { data: communityData, error: communityError } = await supabase
            .from("communities")
            .select("name, icon_image")
            .eq("id", top3CommunityIDs[i].id)
            .single();
          if (communityError) console.log("Error fetching community info: ", communityError.message);

          userInfo.top3Communities.push({
            name: communityData.name,
            icon: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/community_icon/${communityData.icon_image}`,
            numPosts: top3CommunityIDs[i].posts,
          });
        }
      }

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
      <section className="flex mt-[var(--header-height)]">
        <LeftPanel uid={user?.id} username={userInfo.username} />
        {profileExists ? (
          <div className="py-4 px-4 md:px-8 flex flex-col gap-4 w-full mx-auto max-w-[1000px]">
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
                skills={userInfo.skills}
                availability={userInfo.availability}
                hours={userInfo.hours}
                topCommunities={userInfo.top3Communities}
                connections={userInfo.connections}
              />
              <div className="w-2/3 bg-componentBackground rounded-2xl"></div>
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
