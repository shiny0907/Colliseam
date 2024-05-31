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
    id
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
      "https://cdn.discordapp.com/attachments/1238446257861693531/1245579199020793856/image.png?ex=66594386&is=6657f206&hm=13746f70b20d610f3dfd97f35dacab811e2663d77951eaac397e8c46cc5f9250&",
    ],
    images2: [
      "https://cdn.discordapp.com/attachments/1238446257861693531/1245549964688490516/image.png?ex=6659284c&is=6657d6cc&hm=5cc3fdc723a0a871e3c0d29c148000c8f5f091041daf120bf671249bc71de87e&",
      "https://cdn.discordapp.com/attachments/1238446257861693531/1245423902524702760/image.png?ex=66595ba5&is=66580a25&hm=b7f9e1e49ea7e721cc9a263e31214f7e1bc9f8c84afd2d23c24d8154e3fd79bc&",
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

        console.log("Post data: ", postData[0]);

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
        };
      });

      const posts = await Promise.all(postsPromises);
      setPosts(posts);
    };

    fetchPosts();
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
      {/* <Post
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
        flairs={flairs}
        content={content}
      /> */}
    </div>
  );
}
