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

export default async function ProfileDetails(props: Props) {
  const { userprofile } = await props.params;
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.log("Error fetching user");
    return;
  }

  let profileExists = true;

  const postsPosted = await getCustomFeed(user?.id!, "posted");
  const postsUpvoted = await getCustomFeed(user?.id!, "upvoted");
  const postsSaved = await getCustomFeed(user?.id!, "bookmarked");
  const projects = await getProjects(user?.id!);

  const { data: profileData, error: profileError, status } = await supabase.from("profiles").select(`*`).eq("username", userprofile).single();

  const { data: followedUsers, error: userFollowError } = await supabase
    .from("user_follows")
    .select("followed_id")
    .eq("follower_id", profileData?.id!);

  if (userFollowError) {
    console.log("Error fetching follow data: ", userFollowError.message);
  }

  const { data: followerUsers, error: userFollowedByError } = await supabase
    .from("user_follows")
    .select("follower_id")
    .eq("followed_id", profileData?.id!);

  if (userFollowedByError) {
    console.log("Error fetching followed by data: ", userFollowedByError.message);
  }

  if (profileError) {
    console.log("Error fetching user data: ", profileError.message);
    profileExists = false;
  }
  if (profileError && status !== 406) {
    throw profileError;
  }

  if (profileData) {
    console.log("User data loaded successfully!");
  }
  // } catch (error) {
  //   console.log("Error loading user data! " + error);
  // }

  if (userprofile === "undefinied") {
    redirect("/login");
  }

  return (
    <>
      {profileExists ? (
        <div className="mx-auto flex flex-col gap-5 px-5 py-5 md:px-8">
          <BannerCard
            initialFollowing={!!followedUsers?.some((follower: any) => follower.follower_id === user.id)}
            isFollowedBy={!!followerUsers?.some((followed: any) => followed.followed_id === user.id)}
            isSelf={user.id === user.id}
          />
          <section className="flex min-h-screen gap-5">
            <BioCard
              // @ts-expect-error
              title={profileData?.aboutme?.title!}
              // @ts-expect-error
              subtitle={profileData?.aboutme?.subtitle!}
              // @ts-expect-error
              bio={profileData?.aboutme?.bio!}
              numFollowers={followedUsers?.length!}
              numFollowing={followerUsers?.length!}
              nexPoints={profileData?.points!}
              views={0}
              reached={0}
              answers={0}
              questions={0}
              skills={profileData?.skills!}
              // @ts-expect-error
              connections={profileData?.connections!}
              dateCreated={profileData?.created_at!}
            />
            <ProfileActivity
              userInfo={{
                user_id: profileData?.id!,
                postsPosted: postsPosted,
                postsUpvoted: postsUpvoted,
                postsSaved: postsSaved,
                projects: projects,
              }}
            />
          </section>
        </div>
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ProfileDNE user={user} />
        </div>
      )}
    </>
  );
}
