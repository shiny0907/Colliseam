"use server";

import { createClient } from "@/utils/supabase/server";

const supabase = createClient();

export async function createPost(postData) {}

export async function editPost(postID, postData) {}

export async function deletePost(postID) {}

export async function togglePostVote(userData, postID, isUpvote) {
  // NO LONGER NEEDED, REPLACED WITH SQL FUNCTION
}

export async function toggleSave(userID, postID) {
  const { data, error } = await supabase.from("profiles").select("posts_saved").eq("id", userID).single();
  if (error) {
    console.log("Error fetching user profile: ", error.message);
    return;
  }

  const postsSaved = data.posts_saved;
  const newPostsSaved = postsSaved.includes(postID) ? postsSaved.filter((id) => id !== postID) : [...postsSaved, postID];

  const { error: updateError } = await supabase.from("profiles").update({ posts_saved: newPostsSaved }).eq("id", userID);
  if (updateError) {
    console.log("Error updating user profile: ", updateError.message);
    return;
  }
}

export async function writeComment(postID, commentData) {}

export async function editComment(commentID, commentData) {}

export async function deleteComment(commentID) {}

export async function toggleCommentvote(commentID) {}
