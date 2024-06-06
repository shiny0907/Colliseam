"use server";

import { createClient } from "../../../../utils/supabase/server";

export async function createPost(data) {}

export async function createCommunity(data, formData) {
  const client = createClient();

  const { data: community, error } = await client.from("communities").insert([data]).select("*").single();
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
