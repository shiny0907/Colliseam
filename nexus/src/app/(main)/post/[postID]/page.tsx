import RightPanel from "@/app/(main)/home/components/rightpanel";
import ReplyField from "./components/reply";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import Post from "@/app/(main)/ui/components/post/Post";
import CommentSection from "./components/commentSection";

export default async function PostPage({ params }: { params: { postID: string } }) {
  const supabase = createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) {
    console.log("Error fetching user");
    return;
  }

  const { data, error } = await supabase.from("profiles").select(`avatar_url`).eq("id", user?.id).single();
  const { data: postData, error: postError } = await supabase.from("posts").select("*").eq("id", parseInt(params.postID)).single();
  const { data: authorData, error: authorError } = await supabase
    .from("profiles")
    .select("id, full_name, username, avatar_url, skills, users_following, followed_by, points, aboutme")
    .eq("id", postData.author)
    .single();
  if (authorError) {
    console.log("Error fetching author info: ", authorError.message);
  }
  if (!authorData) {
    console.log("No author data found");
    return;
  }

  let { data: initialProfileData, error: profileError } = await supabase
    .from("profiles")
    .select("posts_saved, comments_upvoted, comments_downvoted, comments_saved, avatar_url")
    .eq("id", user.id)
    .single();

  if (profileError) {
    console.log("Error fetching profile data: ", profileError.message);
    return null;
  }

  const { data: postsUpvotedData, error: postsUpvotedError } = await supabase.rpc("get_upvoted_post_ids", {
    target_user: user.id,
    result_limit: 1000,
  });
  if (postsUpvotedError) {
    console.error(postsUpvotedError);
    return;
  }

  const { data: postsDownvotedData, error: postsDownvotedError } = await supabase.rpc("get_downvoted_post_ids", {
    target_user: user.id,
    result_limit: 1000,
  });
  if (postsDownvotedError) {
    console.error(postsDownvotedError);
    return;
  }

  const profileData = {
    ...initialProfileData,
    posts_upvoted: postsUpvotedData,
    posts_downvoted: postsDownvotedData,
  };

  const post = {
    headerData: {
      isSelf: user.id === authorData.id,
      username: authorData.username,
      displayName: authorData.full_name,
      userTitle: authorData.aboutme.title,
      userSubtitle: authorData.aboutme.subtitle,
      userBio: authorData.aboutme.bio,
      userFollowers: authorData.followed_by.length,
      userFollowing: authorData.users_following.length,
      userSkills: authorData.skills,
      userPoints: authorData.points,
      href: `/profile/${authorData.username}`,
      tags: postData.flairs,
      time: postData.created_at,
      profilePicture: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${authorData.avatar_url}`,
      postID: postData.id,
    },
    bodyData: {
      title: postData.title,
      content: postData.content,
      images: postData.images ?? [],
      displayMode: "Big",
      postID: postData.id,
    },
    footerData: {
      voteStat: postData.num_upvotes - postData.num_downvotes,
      initialUpvote: profileData.posts_upvoted.includes(postData.id),
      initialDownvote: profileData.posts_downvoted.includes(postData.id),
      initialFavorite: profileData.posts_saved.includes(postData.id),
      numberOfComments: postData.num_comments,
      numberOfViews: postData.num_views,
      postID: postData.id,
    },
  };

  return (
    <div className="flex flex-grow justify-center text-white">
      <div className="w-full max-w-[750px] border-blackLight pb-3 md:w-4/5 md:border-x">
        <Link className="sticky top-0 z-20 flex w-full items-center border-b border-blackLight bg-black px-5 py-4" href="/home">
          <svg width="20" height="18" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8.66667 16L2 9M2 9L8.66667 2M2 9H18" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="ml-2 inline-block text-lg font-bold">Back to feed</p>
        </Link>
        <Post
          headerData={post.headerData}
          bodyData={post.bodyData}
          footerData={post.footerData}
          styleOverrides="cursor-default border-none hover:bg-black px-5"
        />
        <ReplyField postID={parseInt(params.postID)} avatarUrl={data?.avatar_url} />
        <CommentSection postID={parseInt(params.postID)} profileData={profileData} />
      </div>
      <div className="w-96">
        <RightPanel />
      </div>
    </div>
  );
}
