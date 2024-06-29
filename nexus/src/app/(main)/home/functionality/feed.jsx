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
      const user = supabase.auth.getUser();
      if (!user) {
        console.log("Error fetching user info");
        return;
      }

      const { data: postsData, error: postsError } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
      if (postsError) console.log("Error fetching posts: ", postsError.message);

      const postsPromises = postsData.map(async (postData) => {
        const { data: authorData, error: authorError } = await supabase
          .from("profiles")
          .select("full_name, username, avatar_url")
          .eq("id", postData.author)
          .single();
        if (authorError) console.log("Error fetching author info: ", authorError.message);
        return {
          headerData: {
            username: authorData.full_name,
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
          },
          footerData: {
            voteStat: postData.num_upvotes - postData.num_downvotes,
            numberOfComments: postData.comments.length,
            numberOfViews: postData.num_views,
            postID: postData.id,
          },
        };
      });

      const posts = await Promise.all(postsPromises);
      setPosts(posts);
    };

    fetchPosts();

    // const subscription = supabase
    //   .channel("posts")
    //   .on("INSERT", async (payload) => {
    //     setNewPostsCount((count) => count + 1);
    //     await fetchPosts();
    //   })
    //   .subscribe();

    // return () => {
    //   supabase.removeChannel(subscription);
    // };
  });

  return (
    <>
      <div className={`w-full bg-black text-white mt-2`}>
        <nav className="flex justify-between px-4 text-sm border-b border-blackLight pb-2">
          <button className="flex items-center hover:bg-blackLight rounded-xl px-2 py-1 gap-1 duration-200">
            <IoFilter className="text-lg" />
            <p>Filter</p>
          </button>
          <div className="group relative h-full">
            <button className="flex items-center group-hover:bg-blackLight rounded-xl px-2 py-1 gap-1 duration-200">
              <PiSquaresFourLight className="text-xl" />
              <p>Card View</p>
            </button>

            <div className="invisible group-hover:visible absolute flex flex-col bg-blackLight rounded-xl z-10">
              <button className="px-4 py-2 hover:bg-black duration-200 border-b border-black rounded-t-xl" onClick={() => changeDisplay("Compact")}>
                List View
              </button>
              <button className="px-4 py-2 hover:bg-black duration-200 rounded-b-xl" onClick={() => changeDisplay("Big")}>
                Card View
              </button>
            </div>
          </div>
        </nav>

        {newPostsCount > 0 && (
          <button
            className="bg-black p-4 w-full text-white flex items-center justify-center border-b border-[#222] font-medium"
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
