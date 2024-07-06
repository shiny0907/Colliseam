"use server";

import { createClient } from "@/utils/supabase/server";

// this file will likely be useless since the functions will be implemented directly in the database

const supabase = createClient();

export async function createPost(postData) {}

export async function editPost(postID, postData) {}

export async function deletePost(postID) {}

export async function editComment(commentID, commentData) {}

export async function deleteComment(commentID) {}

export async function toggleCommentvote(commentID) {}
