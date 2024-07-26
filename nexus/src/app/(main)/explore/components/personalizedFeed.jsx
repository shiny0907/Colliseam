"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import Post from "../../ui/components/post/Post";

export default function PersonalizedFeed({
  searchQuery = "",
  sortBy = "created_at",
  includesAllTags = [],
  includesAnyTags = [],
  project = null,
  viewMode = "Big",
  initialLimit = 10,
  styleOverrides = "",
}) {
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(initialLimit);

  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const uid = (await supabase.auth.getUser()).data.user.id;
      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("posts_upvoted, posts_downvoted, posts_saved")
        .eq("id", uid)
        .single();
      if (userError) {
        console.error(userError);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.rpc("get_posts", {
        search_query: searchQuery,
        sort_by: sortBy,
        includes_all_tags: null,
        includes_any_tags: null,
        project_id: project,
        result_limit: limit,
      });
      if (error) {
        console.error(error);
        setLoading(false);
        return;
      }
      console.log(data);
      setFeed(translateData(data, userData));
      setLoading(false);
    };

    fetchData();
  }, [searchQuery, sortBy, JSON.stringify(includesAllTags), JSON.stringify(includesAnyTags), limit]);

  const translateData = (data, userData) => {
    return data.map((item) => {
      return {
        headerData: {
          isSelf: item.is_self,
          username: item.username,
          displayName: item.display_name,
          userTitle: item.user_about.title || "",
          userSubtitle: item.user_about.subtitle || "",
          userBio: item.user_about.bio || "",
          userFollowers: item.user_followers,
          userFollowing: item.user_following,
          userSkills: item.user_skills,
          userPoints: item.user_points,
          href: `/profile/${item.username}`,
          tags: item.tags,
          time: item.date_created,
          profilePicture: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${item.profile_picture}`,
          postID: item.post_id,
        },

        bodyData: {
          title: item.title,
          content: item.content,
          images: item.images,
          displayMode: item.display_mode,
          postID: item.post_id,
        },

        footerData: {
          voteStat: item.vote_stat,
          initialUpvote: userData.posts_upvoted.includes(item.post_id),
          initialDownvote: userData.posts_downvoted.includes(item.post_id),
          initialFavorite: userData.posts_saved.includes(item.post_id),
          numberOfComments: item.number_of_comments.toString(),
          numberOfViews: item.number_of_views.toString(),
          postID: item.post_id,
        },
      };
    });
  };

  return (
    <div className="flex w-full flex-col">
      {feed.map((post) => (
        <Post
          key={post.bodyData.postID}
          headerData={post.headerData}
          bodyData={post.bodyData}
          footerData={post.footerData}
          styleOverrides={styleOverrides}
        />
      ))}
    </div>
  );
}
