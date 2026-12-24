import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

// Force dynamic rendering to prevent build-time Supabase errors
export const dynamic = "force-dynamic";

export default async function Profile() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) {
      console.error("Error fetching user info: ", userError.message);
      throw userError;
    }
    if (!user) {
      redirect("/login");
    }
    const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", user.id).single();
    if (profileError) throw profileError;
    if (!profileData) {
      throw new Error("No profile data found.");
    }
    redirect(`/profile/${profileData.username}`);
  } catch (error) {
    console.error("Error in Profile component: ", error.message);
    throw error;
  }
}
