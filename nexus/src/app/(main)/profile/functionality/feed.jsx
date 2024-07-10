"use client";
import { createClient } from "@/utils/supabase/client";
import Post from "@/app/(main)/ui/components/post/Post";
import Loading from "@/app/(main)/ui/components/loading";
import { useEffect, useState } from "react";

export default function Feed({ postIDs, sortBy = "", searchQuery = "" }) {
  const supabase = createClient();
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) {
        console.log("Error fetching user: ", userError.message);
        return;
      }

      const {
        data: { posts_upvoted: postsUpvoted, posts_downvoted: postsDownvoted, posts_saved: postsSaved },
        error: postsVotedError,
      } = await supabase.from("profiles").select("posts_upvoted, posts_downvoted, posts_saved").eq("id", user.id).single();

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
          orderOptions = { ascending: false };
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
        posts = [];
      }

      if (searchQuery) {
        posts = posts.filter((post) => post.title.toLowerCase().includes(searchQuery.toLowerCase()));
      }

      const postsPromises = posts.map(async (postData) => {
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
            time: new Date(postData.created_at).toLocaleDateString(),
            profilePicture: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${authorData.avatar_url}`,
          },
          bodyData: {
            title: postData.title,
            content: postData.content,
            images: postData.images ?? [],
            postID: postData.id,
          },
          footerData: {
            voteStat: postData.num_upvotes - postData.num_downvotes,
            initialUpvote: postsUpvoted.includes(postData.id),
            initialDownvote: postsDownvoted.includes(postData.id),
            initialFavorite: postsSaved.includes(postData.id),
            numberOfComments: postData.num_comments,
            numberOfViews: postData.num_views,
            postID: postData.id,
          },
        };
      });

      const postsData = await Promise.all(postsPromises);
      setPosts(postsData);
    };

    postIDs && fetchPosts();
  }, [postIDs]);

  return (
    <>
      {posts.length > 0 ? (
        <div className="flex w-full flex-col overflow-x-hidden">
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
