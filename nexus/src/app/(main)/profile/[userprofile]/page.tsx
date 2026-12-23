import { redirect } from "next/navigation";

import ProfileDNE from "@/app/(main)/profile/[userprofile]/ProfileDNE";
import BannerCard from "@/app/(main)/profile/components/BannerCard";
import BioCard from "@/app/(main)/profile/components/BioCard";
import ProfileActivity from "@/app/(main)/profile/components/ProfileActivity";
import { createClient } from "@/utils/supabase/server";
import { getCustomFeed } from "@/lib/api/posts/feed";
import { getProjects } from "@/lib/api/projects";

type Props = {
  params: Promise<{ userprofile: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ProfilePage(props: Props) {
  const { userprofile } = await props.params;
  console.log("User profile:", userprofile);

  if (!userprofile) {
    console.log("No username provided");
    return <div>Invalid profile URL</div>;
  }

  console.log("userprofile", userprofile);
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.log("Error fetching user or user not authenticated");
    return redirect("/login");
  }

  let profileExists = true;

  // Try to fetch the profile data first
  const { data: profileData, error: profileError, status } = await supabase.from("profiles").select(`*`).eq("username", userprofile).single();

  if (profileError) {
    console.log("Error fetching profile data: ", profileError.message);
    profileExists = false;

    // Only throw errors that aren't 'not found' errors
    if (status !== 406) {
      throw profileError;
    }
  }

  // If profile doesn't exist, show the ProfileDNE page
  if (!profileExists || !profileData) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <ProfileDNE user={user} />
      </div>
    );
  }

  // Safely get user data - only if profile exists
  const postsPosted = (await getCustomFeed(profileData.id, "posted")) || [];
  const postsUpvoted = (await getCustomFeed(profileData.id, "upvoted")) || [];
  const postsSaved = (await getCustomFeed(profileData.id, "bookmarked")) || [];
  const projects = (await getProjects(profileData.id)) || [];

  // Safely get follow data with proper error handling
  const { data: followedUsers = [], error: userFollowError } = await supabase
    .from("user_follows")
    .select("followed_id")
    .eq("follower_id", profileData.id);

  if (userFollowError) {
    console.log("Error fetching follow data: ", userFollowError.message);
  }

  const { data: followerUsers = [], error: userFollowedByError } = await supabase
    .from("user_follows")
    .select("follower_id")
    .eq("followed_id", profileData.id);

  if (userFollowedByError) {
    console.log("Error fetching followed by data: ", userFollowedByError.message);
  }

  // Extract profile data with fallbacks for null/undefined values
  const aboutme =
    (profileData.aboutme as {
      title?: string;
      subtitle?: string;
      bio?: string;
    }) || {};

  const skills = (profileData.skills as string[]) || [];
  const connections =
    (profileData.connections as {
      name: string;
      url: string;
    }[]) || [];

  return (
    <div className="mx-auto flex flex-col gap-5 px-5 py-5 md:px-8">
      <BannerCard
        initialFollowing={!!followerUsers?.some((row: any) => row.follower_id === user.id)}
        isFollowedBy={!!followedUsers?.some((row: any) => row.followed_id === user.id)}
        isSelf={user.id === profileData.id}
        profileData={profileData}
      />
      <section className="flex min-h-screen gap-5">
        <BioCard
          title={aboutme.title || ""}
          subtitle={aboutme.subtitle || ""}
          bio={aboutme.bio || ""}
          numFollowers={followerUsers?.length || 0}
          numFollowing={followedUsers?.length || 0}
          nexPoints={profileData.points || 0}
          views={0}
          reached={0}
          answers={0}
          questions={0}
          skills={skills}
          connections={connections}
          dateCreated={profileData.created_at || new Date().toISOString()}
        />
        <ProfileActivity
          userInfo={{
            user_id: profileData.id,
            postsPosted,
            postsUpvoted,
            postsSaved,
            projects,
          }}
        />
      </section>
    </div>
  );
}
