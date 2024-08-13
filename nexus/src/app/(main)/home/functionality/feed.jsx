"use client";
import { createClient } from "@/utils/supabase/client";
import Post from "@/app/(main)/ui/components/post/Post";
import { useEffect, useState } from "react";
import { IoFilter } from "react-icons/io5";
import { PiSquaresFourLight } from "react-icons/pi";

export default function Feed() {
  const supabase = createClient();
  const [posts, setPosts] = useState([]);
  const [newPostsCount, setNewPostsCount] = useState(69);
  const [display, changeDisplay] = useState("Big");

  useEffect(() => {
    const fetchPosts = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data) {
        console.log("Error fetching user info");
        return;
      }

      const user = data.user;

      const { data: postsSavedData, error: postsSavedError } = await supabase.from("profiles").select("posts_saved").eq("id", user.id).single();
      if (postsSavedError) {
        console.error(postsSavedError);
        setLoading(false);
        return;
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
        posts_saved: postsSavedData.posts_saved,
        posts_upvoted: postsUpvotedData,
        posts_downvoted: postsDownvotedData,
      };

      const { data: postsData, error: postsError } = await supabase
        .from("posts")
        .select(
          `
        *,
        profiles (id, full_name, username, avatar_url, skills, users_following, followed_by, points, aboutme, admin)
      `,
        )
        .order("created_at", { ascending: false });
      if (postsError) console.log("Error fetching posts: ", postsError.message);

      const postsPromises = postsData.map(async (postData) => {
        const authorData = postData.profiles;
        return {
          headerData: {
            isSelf: authorData.id === user.id,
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
            displayMode: display,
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
      });

      const posts = await Promise.all(postsPromises);
      setPosts(posts);
    };

    fetchPosts();
  });

  return (
    <>
      <div className={`relative w-full bg-black text-white`}>
        <nav className="sticky top-0 z-50 flex justify-between border-b border-blackLight bg-black font-medium text-white">
          <button className="text-bold flex w-1/2 items-center justify-center py-5 duration-200 hover:text-white/75">For you</button>
          <button className="flex w-1/2 items-center justify-center py-5 text-white/50 duration-200 hover:text-white/75">Following</button>
        </nav>

        {newPostsCount > 0 && (
          <button
            className="flex w-full items-center justify-center border-b border-blackLight bg-black p-5 font-medium text-white duration-200 hover:bg-[#222]/40"
            onClick={() => setNewPostsCount(0)}
          >
            <svg width="1em" height="1em" viewBox="0 0 24 23" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-1.5">
              <path
                d="M20.2777 6.01736C18.5402 3.01798 15.2928 1 11.5735 1C7.35641 1 3.74608 3.59419 2.25542 7.2717M17.2258 7.2717H22.25V2.25434M2.97234 16.0521C4.70977 19.0515 7.95716 21.0694 11.6765 21.0694C15.8936 21.0694 19.5039 18.4753 20.9946 14.7977M6.02424 14.7977H1V19.8151"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Refresh Feed
          </button>
        )}

        {posts.length > 0 && posts.map((post, index) => <Post key={index} {...post} />)}
      </div>
    </>
  );
}
