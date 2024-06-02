import { createClient } from "@/utils/supabase/client";
import Post from "../components/post";
import { useEffect, useState } from "react";

export default function Feed() {
  const supabase = createClient();
  const [posts, setPosts] = useState([]);
  const [newPostsCount, setNewPostsCount] = useState(0);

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

  useEffect(() => {
    const fetchPosts = async () => {
      const user = supabase.auth.getUser();
      if (!user) {
        console.log("Error fetching user info");
        return;
      }

      const { data: postsData, error: postsError } = await supabase.from("posts").select("*");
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

        return {
          datePosted: new Date(postData.created_at).toLocaleDateString(),
          authorID: postData.author_id,
          authorName: authorData.full_name,
          authorUsername: authorData.username,
          title: postData.title,
          communityName: communityData.name,
          communityIcon: communityData.icon_image,
          numUpvotes: postData.num_upvotes,
          numDownvotes: postData.num_downvotes,
          comments: postData.comments,
          numViews: postData.num_views,
          images: postData.images,
          flairs: postData.flairs,
          content: postData.content,
          id: postData.id,
          isAd: postData.ad,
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
  }, []);

  return (
    <div className={`w-full bg-red-400 overflow-x-hidden flex flex-col`}>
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
      {posts.length > 0 ? posts.map((post, index) => <Post key={index} {...post} />) : <p>No posts to display</p>}
      <Post
        datePosted={datePosted}
        authorUsername={authorUsername}
        title={title}
        communityName={communityName}
        communityIcon={communityIcon}
        numUpvotes={numUpvotes}
        numDownvotes={numDownvotes}
        comments={comments}
        numViews={numViews}
        images={images}
        flairs={flairs}
        content={content}
        id={id}
      />
      <Post
        datePosted={datePosted}
        authorUsername={authorUsername}
        title={title}
        communityName={communityName}
        communityIcon={communityIcon}
        numUpvotes={numUpvotes}
        numDownvotes={numDownvotes}
        comments={comments}
        numViews={numViews}
        images={images2}
        flairs={[]}
        content={content}
        isAd={true}
      />
      <Post
        datePosted={datePosted}
        authorUsername={authorUsername}
        title={title}
        communityName={communityName}
        communityIcon={communityIcon}
        numUpvotes={numUpvotes}
        numDownvotes={numDownvotes}
        comments={comments}
        numViews={numViews}
        images={images3}
        flairs={[]}
        content={content}
      />
    </div>
  );
}
