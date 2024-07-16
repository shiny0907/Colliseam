import { createClient } from "@/utils/supabase/server";
import Comment from "./comment";

export default async function CommentSection({ postID }) {
  const supabase = createClient();

  let comments = [];

  const { data: userData } = await supabase.auth.getUser();

  const { data: commentData, error } = await supabase
    .from("comments")
    .select(
      `
  *,
  profiles (username, full_name, avatar_url, skills, users_following, followed_by, points, aboutme)
`,
    )
    .eq("post_id", postID);
  if (error) {
    console.log("Error fetching comments: ", error.message);
    return;
  }

  const userID = userData.user.id;
  const { data: profileData, error: userError } = await supabase
    .from("profiles")
    .select("comments_upvoted, comments_downvoted, comments_saved, avatar_url")
    .eq("id", userID)
    .single();

  if (commentData) {
    for (let comment of commentData) {
      if (comment.parent_id === null) {
        comments.push(getCommentData(comment));
      }
    }
  }

  function getCommentData(commentRow) {
    const authorData = commentRow.profiles;

    return {
      id: commentRow.id,
      postID: commentRow.post_id,
      content: commentRow.content,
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
      voteStat: commentRow.num_upvotes - commentRow.num_downvotes,
      bookmarkState: profileData.comments_saved.includes(commentRow.id),
      userVote: profileData.comments_upvoted.includes(commentRow.id) ? "up" : profileData.comments_downvoted.includes(commentRow.id) ? "down" : null,
      children: commentData.filter((comment) => commentRow.children.includes(comment.id)).map((comment) => getCommentData(comment)),
      depth: commentRow.node_depth,
      createdAt: commentRow.created_at,
    };
  }

  return (
    <div className="flex flex-col px-5 py-4">
      {comments.map((comment) => (
        <Comment key={comment.id} comment={comment} userAvatar={profileData.avatar_url} />
      ))}
    </div>
  );
}
