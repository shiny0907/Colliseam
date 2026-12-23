import { redirect } from "next/navigation";

import ProfileDNE from "@/app/(main)/profile/[userprofile]/ProfileDNE";
import ProfileView from "@/app/(main)/profile/components/ProfileView";
import { createClient } from "@/utils/supabase/server";
import { getCustomFeed } from "@/lib/api/posts/feed";
import { getProjects } from "@/lib/api/projects";

type Props = {
  params: Promise<{ userprofile: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ProfilePage(props: Props) {
  const { userprofile } = await props.params;
  if (!userprofile) {
    return <div>Invalid profile URL</div>;
  }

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

  const isSelf = profileData.id === user.id;

  // Upvoted and Saved are private: only fetched on your own profile
  const [postsPosted, postsUpvoted, postsSaved, owned, memberRows] = await Promise.all([
    getCustomFeed(profileData.id, "posted", 50, 0, user.id),
    isSelf ? getCustomFeed(profileData.id, "upvoted", 50, 0, user.id) : Promise.resolve([]),
    isSelf ? getCustomFeed(profileData.id, "bookmarked", 50, 0, user.id) : Promise.resolve([]),
    getProjects(profileData.id),
    supabase.from("project_members").select("project_id").eq("user_id", profileData.id),
  ]);

  // Projects they own, then projects they joined
  const ownedProjects = owned || [];
  const joinedIds = (memberRows.data || []).map((r: any) => r.project_id).filter((id: any) => !ownedProjects.some((p: any) => p.id === id));
  const { data: joinedProjects } = joinedIds.length ? await supabase.from("projects").select("*").in("id", joinedIds) : { data: [] as any[] };
  const projects = [...ownedProjects, ...(joinedProjects || [])];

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
    <ProfileView
      profile={profileData as any}
      about={aboutme}
      skills={skills}
      links={connections}
      isSelf={isSelf}
      following={!!followerUsers?.some((row: any) => row.follower_id === user.id)}
      followsYou={!!followedUsers?.some((row: any) => row.followed_id === user.id)}
      followers={followerUsers?.length || 0}
      followingCount={followedUsers?.length || 0}
      posts={{ posted: postsPosted || [], upvoted: postsUpvoted || [], saved: postsSaved || [] }}
      projects={projects}
    />
  );
}
