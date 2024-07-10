import { createClient } from "@/utils/supabase/server";
import Comment from "./comment";

export default async function CommentSection({ postID }) {
  const supabase = createClient();

  let comments = [];

  const { data: userData } = await supabase.auth.getUser();

  const { data: commentData, error } = await supabase.from("comments").select("*").eq("post_id", postID);
  if (error) {
    console.log("Error fetching comments: ", error.message);
    return;
  }

  const userID = userData.user.id;

  if (commentData) {
    for (let comment of commentData) {
      const { data: authorData, error: authorError } = await supabase
        .from("profiles")
        .select("username, full_name, avatar_url, skills, users_following, followed_by, points, aboutme")
        .eq("id", comment.author)
        .single();

      if (authorError) {
        console.log("Error fetching author data: ", authorError.message);
        return;
      }

      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("comments_upvoted, comments_downvoted, comments_saved")
        .eq("id", userID)
        .single();

      comments.push({
        id: comment.id,
        content: comment.content,
        authorName: authorData.username,
        authorFullName: authorData.full_name,
        authorAvatar: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${authorData.avatar_url}`,
        authorTitle: authorData.aboutme.title,
        authorSubtitle: authorData.aboutme.subtitle,
        authorBio: authorData.aboutme.bio,
        authorSkills: authorData.skills,
        authorPoints: authorData.points,
        userFollowing: authorData.users_following.length,
        userFollowers: authorData.followed_by.length,
        voteStat: comment.num_upvotes - comment.num_downvotes,
        bookmarkState: userData.comments_saved.includes(comment.id),
        userVote: userData.comments_upvoted.includes(comment.id) ? "up" : userData.comments_downvoted.includes(comment.id) ? "down" : null,
        childrenIDs: comment.children,
        depth: comment.node_depth,
        createdAt: comment.created_at,
      });
    }
  }

  return (
    <div className="flex flex-col px-5 py-4">
      {comments.map((comment) => (
        <Comment key={comment.id} comment={comment} />
      ))}
    </div>
  );
}
