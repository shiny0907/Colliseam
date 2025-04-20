"use server";

import { createClient } from "@/utils/supabase/server";


// interface ProfileData {
//   username: string | null;
//   avatar_url: string | null;
//   full_name: string | null;
//   display_name: string | null;


// //   phone_number: string | null;
// }

// Functions to get information about profiles:

export async function getProfile(uuid: string): Promise<any> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select(`*`).eq("id", uuid).single();
  if (error) {
    console.log("Error fetching profile: ", error.message);
    throw error;
  }
  return data;
}

export async function profileExists(uuid?: string, username?: string): Promise<boolean> {
  const supabase = await createClient();
  if (!uuid && !username) {
    return false;
  }
  const { data, error } = await supabase.from("profiles").select(`*`)
    .eq("id", uuid!)
    .eq("username", username!)
    .single();
  if (error) {
    console.log("Error checking profile existence: ", error.message);
    return false;
  }
  return !!data;
}

// Functions to update profiles:

export async function updateProfile(user_id: string, data: any) {
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(data).eq("id", user_id).single();
  if (error) {
    throw error;
  }
}

export async function updateProfileAvatar(user_id: string, avatar: File) {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("profiles").select(`username, avatar_url, full_name`).eq("id", user_id).single();
    if (error) {
      throw error;
    }
    let fileExtension = avatar?.name.split(".").pop();
    let filePath = `${user_id}-${Math.random()}.${fileExtension}`;
    const { error: storageError } = await supabase.storage.from("avatars").upload(filePath, avatar!);
    if (storageError) {
      console.log("Error uploading avatar: ", storageError.message);
      throw storageError;
    }
    return filePath;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function updateProfileBanner(user_id: string, banner: File) {
  try {
    const supabase = await createClient();
    
    // Get the current profile to check for existing banner
    const { data: profile } = await supabase.from("profiles").select("banner_url").eq("id", user_id).single();
    
    // If there's an existing banner, delete it first
    if (profile?.banner_url) {
      const { error: deleteError } = await supabase.storage.from("banner").remove([profile.banner_url]);
      if (deleteError) {
        console.log("Error deleting previous banner:", deleteError.message);
        // Continue even if delete fails
      }
    }
    
    // Upload new banner
    const fileExtension = banner.name.split(".").pop();
    const filePath = `${user_id}-banner-${Math.random()}.${fileExtension}`;
    const { error: uploadError } = await supabase.storage.from("banner").upload(filePath, banner);

    if (uploadError) {
      console.error("Error uploading banner:", uploadError.message);
      throw uploadError;
    }

    // Update profile with banner URL
    await updateProfile(user_id, {
      banner_url: filePath,
      updated_at: new Date().toISOString(),
    });
    
    return filePath;
  } catch (error) {
    console.error("Error in updateProfileBanner:", error);
    return null;
  }
}