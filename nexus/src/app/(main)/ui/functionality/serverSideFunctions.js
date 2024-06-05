"use server";

import { createClient } from "../../../../utils/supabase/server";
// import { decode } from "base64-arraybuffer";

export async function createPost(data) {}

export async function createCommunity(data, formData) {
  const client = createClient();
  const { data: user, error: userError } = await client.auth.getUser();
  if (userError) {
    console.error(userError);
    return;
  }
  const owner = user.user.id;

  const { data: community, error } = await client
    .from("communities")
    .insert([{ ...data, owner }])
    .select("*")
    .single();
  if (error) {
    console.error(error);
  }

  console.log(community);

  if (community && community.id) {
    // todo upload icon and banner
  } else {
    console.error("Community not created");
  }

  return community;
}
