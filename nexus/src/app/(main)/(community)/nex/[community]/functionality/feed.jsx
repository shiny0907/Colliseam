"use client";
import { createClient } from "@/utils/supabase/client";
import Post from "@/app/(main)/ui/components/post/Post";
import Loading from "@/app/(main)/ui/components/loading";
import { useEffect, useState } from "react";

export default function Feed({ postIDs, sortBy = "", searchQuery = "" }) {
  const supabase = createClient();
  const [posts, setPosts] = useState([]);
  const [newPostsCount, setNewPostsCount] = useState(0);

  useEffect(() => {
    const fetchPosts = async () => {
      let orderColumn;
      let orderOptions;

      switch (sortBy) {
        case "Newest":
          orderColumn = "created_at";
          orderOptions = { ascending: false };
          break;
        case "Oldest":
          orderColumn = "created_at";
          orderOptions = { ascending: true };
          break;
        case "Popular":
          orderColumn = "num_upvotes";
          orderOptions = { ascending: true };
          break;
        default:
          orderColumn = "created_at";
          orderOptions = { ascending: false };
          break;
      }

      let { data: posts, error } = await supabase.from("posts").select("*").order(orderColumn, orderOptions).limit(10);
      if (error) {
        console.log("Error fetching posts: ", error.message);
        return;
      }

      if (postIDs && postIDs.length > 0) {
        posts = posts.filter((post) => postIDs.includes(post.id));
      } else {
        return;
      }

      if (searchQuery) {
        posts = posts.filter((post) => post.title.toLowerCase().includes(searchQuery.toLowerCase()));
      }

      const postsPromises = posts.map(async (postData) => {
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
            time: new Date(postData.created_at).toLocaleDateString(),
            profilePicture: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${authorData.avatar_url}`,
          },
          bodyData: {
            title: postData.title,
            content: postData.content,
            images: postData.images ?? [],
          },
          footerData: {
            voteStat: postData.num_upvotes - postData.num_downvotes,
            numberOfComments: postData.comments.length,
            numberOfViews: postData.num_views,
            postID: postData.id,
          },
        };
      });

      const postsData = await Promise.all(postsPromises);
      setPosts(postsData);
    };

    fetchPosts();

    const subscription = supabase
      .channel("posts")
      .on("INSERT", async (payload) => {
        setNewPostsCount((count) => count + 1);
        await fetchPosts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  return (
    <>
      {posts.length > 0 ? (
        <div className="w-full overflow-x-hidden flex flex-col">
          {newPostsCount > 0 && (
            <button
              className="bg-white p-4 w-full text-primary flex items-center justify-center border-b border-[#E9E9E9] font-medium"
              onClick={() => setNewPostsCount(0)}
            >
              <svg width="1em" height="1em" viewBox="0 0 24 23" fill="none" xmlns="http://www.w3.org/2000/svg" className="mr-1">
                <path
                  d="M20.2777 6.01736C18.5402 3.01798 15.2928 1 11.5735 1C7.35641 1 3.74608 3.59419 2.25542 7.2717M17.2258 7.2717H22.25V2.25434M2.97234 16.0521C4.70977 19.0515 7.95716 21.0694 11.6765 21.0694C15.8936 21.0694 19.5039 18.4753 20.9946 14.7977M6.02424 14.7977H1V19.8151"
                  stroke="#1736A6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              View {newPostsCount} New Posts
            </button>
          )}
          {posts.map((post, index) => (
            <Post key={index} {...post} />
          ))}
        </div>
      ) : (
        <Loading />
      )}
    </>
  );
}
