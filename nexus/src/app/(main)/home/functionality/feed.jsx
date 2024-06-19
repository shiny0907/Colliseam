"use client";
import { createClient } from "@/utils/supabase/client";
import Post from "@/app/(main)/ui/components/post/Post";
import Loading from "../../ui/components/loading";
import { useEffect, useState } from "react";
import { IoFilter } from "react-icons/io5";
import { PiSquaresFourLight } from "react-icons/pi";

export default function Feed() {
  const supabase = createClient();
  const [posts, setPosts] = useState([]);
  const [newPostsCount, setNewPostsCount] = useState(0);
  const [display, changeDisplay] = useState("Big");

  // For dummy posts
  const date = new Date();

  const {
    datePosted,
    authorUsername,
    title,
    communityName,
    communityIcon,
    numUpvotes,
    numDownvotes,
    comments,
    numViews,
    images,
    images2,
    images3,
    flairs,
    content,
    id,
  } = {
    datePosted: `${date.getDate()}/${date.getMonth()}/${date.getFullYear()}`,
    authorUsername: "test cat 1",
    title: "hello",
    communityName: "test community",
    communityIcon: "1.png",
    numUpvotes: 3498,
    numDownvotes: 5,
    comments: [],
    numViews: 0,
    images: ["https://markpacks.net/static/images/headerBackgroundNight.png"],
    images2: [
      "https://a.pinatafarm.com/574x1002/8ba0745820/megamind-peeking.jpg",
      "https://cdn.vox-cdn.com/thumbor/BFFNzo51G3ZnFbHKzLxryqskR5Y=/0x0:599x500/1200x800/filters:focal(286x259:380x353)/cdn.vox-cdn.com/uploads/chorus_image/image/69634797/download__5_.0.jpg",
      "https://markpacks.net/static/images/headerBackgroundNight.png",
    ],
    images3: [
      "https://a.pinatafarm.com/574x1002/8ba0745820/megamind-peeking.jpg",
      "https://cdn.vox-cdn.com/thumbor/BFFNzo51G3ZnFbHKzLxryqskR5Y=/0x0:599x500/1200x800/filters:focal(286x259:380x353)/cdn.vox-cdn.com/uploads/chorus_image/image/69634797/download__5_.0.jpg",
      "https://markpacks.net/static/images/headerBackgroundNight.png",
      "https://markpacks.net/static/images/BP1.png",
    ],
    flairs: ["flair1", "flair2", "flair3"],
    content: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam consectetur,
      elit nec gravida ultricies, felis nisi aliquam nunc, nec ultricies nunc nunc nec nunc.`,
    id: 0,
  };

  const dummyPost = {
    headerData: {
      username: communityName,
      tags: flairs,
      time: datePosted,
      profilePicture: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/community_icon/${communityIcon}`,
    },
    bodyData: {
      title: title,
      content: content,
      images: images,
      displayMode: display,
    },
    footerData: {
      voteStat: numUpvotes - numDownvotes,
      numberOfComments: comments.length,
      numberOfViews: numViews,
    },
  };

  const dummyPost2 = { ...dummyPost, bodyData: { ...dummyPost.bodyData, images: images2 } };
  const dummyPost3 = {
    ...dummyPost,
    headerData: { ...dummyPost.headerData, tags: ["Question"] },
    bodyData: { ...dummyPost.bodyData, isQuestion: true },
  };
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

        const { data: communityData, error: communityError } = await supabase
          .from("communities")
          .select("name, icon_image")
          .eq("id", postData.community)
          .single();
        if (communityError) console.log("Error fetching community info: ", communityError.message);

        // return {
        //   datePosted: new Date(postData.created_at).toLocaleDateString(),
        //   authorID: postData.author_id,
        //   authorName: authorData.full_name,
        //   authorUsername: authorData.username,
        //   title: postData.title,
        //   communityName: communityData.name,
        //   communityIcon: communityData.icon_image,
        //   numUpvotes: postData.num_upvotes,
        //   numDownvotes: postData.num_downvotes,
        //   comments: postData.comments,
        //   numViews: postData.num_views,
        //   images: postData.images,
        //   flairs: postData.flairs,
        //   content: postData.content,
        //   id: postData.id,
        //   isAd: postData.ad,
        // };
        return {
          headerData: {
            username: communityData.name,
            tags: postData.flairs,
            time: postData.created_at,
            profilePicture: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/community_icon/${communityData.icon_image}`,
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
          },
        };
      });

      const posts = await Promise.all(postsPromises);
      setPosts(posts);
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
    // dependencies removed
  });

  return (
    <>
      {/* {posts.length === 0 ? (
        <Loading />
      ) : ( */}
      <div className={`w-full bg-black text-white px-5 mt-2`}>
        <div className="flex justify-between text-sm border-b border-blackLight pb-2">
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
              <button className="px-4 py-2 hover:bg-black duration-200 border-b border-black rounded-t-xl" onClick={() => changeDisplay("Big")}>
                List View
              </button>
              <button className="px-4 py-2 hover:bg-black duration-200 rounded-b-xl" onClick={() => changeDisplay("Compact")}>
                Card View
              </button>
            </div>
          </div>
        </div>

        {newPostsCount > 0 && (
          <button
            className="bg-white p-4 w-full text-primary flex items-center justify-center border-b border-[#222] font-medium"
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

        {posts.length > 0 && posts.map((post, index) => <Post key={index} {...post} />)}
        <Post {...dummyPost} />
        <Post {...dummyPost2} />
        <Post {...dummyPost3} />
      </div>
      {/* )} */}
    </>
  );
}
