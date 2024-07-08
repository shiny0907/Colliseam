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

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("posts_upvoted, posts_downvoted, posts_saved")
        .eq("id", user.id)
        .single();

      const { data: postsData, error: postsError } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
      if (postsError) console.log("Error fetching posts: ", postsError.message);

      const postsPromises = postsData.map(async (postData) => {
        const { data: authorData, error: authorError } = await supabase
          .from("profiles")
          .select("full_name, username, avatar_url, skills, users_following, followed_by, points, aboutme")
          .eq("id", postData.author)
          .single();
        if (authorError) console.log("Error fetching author info: ", authorError.message);
        return {
          headerData: {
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
      <div className={`mt-2 w-full bg-black text-white`}>
        <nav className="flex justify-between border-b border-blackLight px-4 pb-2 text-sm">
          <button className="flex items-center gap-1 rounded-xl px-2 py-1 duration-200 hover:bg-blackLight">
            <IoFilter className="text-lg" />
            <p>Filter</p>
          </button>
          <div className="group relative h-full">
            <button className="flex items-center gap-1 rounded-xl px-2 py-1 duration-200 group-hover:bg-blackLight">
              <PiSquaresFourLight className="text-xl" />
              <p>Card View</p>
            </button>

            <div className="invisible absolute z-10 flex flex-col rounded-xl bg-blackLight group-hover:visible">
              <button className="rounded-t-xl border-b border-black px-4 py-2 duration-200 hover:bg-black" onClick={() => changeDisplay("Compact")}>
                List View
              </button>
              <button className="rounded-b-xl px-4 py-2 duration-200 hover:bg-black" onClick={() => changeDisplay("Big")}>
                Card View
              </button>
            </div>
          </div>
        </nav>

        {newPostsCount > 0 && (
          <button
            className="flex w-full items-center justify-center border-b border-[#222] bg-black p-4 font-medium text-white"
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
