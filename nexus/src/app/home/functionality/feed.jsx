import { createClient } from "@/utils/supabase/client";
import Post from "../components/post";
import { useEffect, useState } from "react";

export default function Feed() {
  const supabase = createClient();
  const [posts, setPosts] = useState([]);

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
    images: [
      "https://cdn.vox-cdn.com/thumbor/VZNJM5S4Cw2i3JaycT9waVLCwqw=/715x248:1689x721/1200x800/filters:focal(972x299:1278x605)/cdn.vox-cdn.com/uploads/chorus_image/image/69305239/shrek4_disneyscreencaps.com_675.0.jpg",
    ],
    images2: [
      "https://cdn.vox-cdn.com/thumbor/BFFNzo51G3ZnFbHKzLxryqskR5Y=/0x0:599x500/1200x800/filters:focal(286x259:380x353)/cdn.vox-cdn.com/uploads/chorus_image/image/69634797/download__5_.0.jpg",
      "https://a.pinatafarm.com/574x1002/8ba0745820/megamind-peeking.jpg",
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
      .on("*", async (payload) => {
        await fetchPosts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  return (
    <div className={`w-full bg-red-400 overflow-x-hidden flex flex-col`}>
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
    </div>
  );
}
