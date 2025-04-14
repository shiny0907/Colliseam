import { createClient } from "@/utils/supabase/server";
import Feed from "@/app/(main)/community/components/Feed";
import QuickPost from "@/app/(main)/community/components/post/QuickPost";
export default async function Community() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("username, avatar_url")
    .eq("id", user?.id || "")
    .single();

  if (profileError || !profileData) {
    console.error("Error fetching profile data:", profileError);
    return null;
  }
  console.log("Profile Data:", profileData);
  return (
    <div className="scrollbar-thin h-[calc(100vh-3rem)]">
      <QuickPost user_id={user?.id || ""} username={profileData?.username!} avatar_url={profileData?.avatar_url!} />
      <Feed user_id={user?.id || ""} />
    </div>
  );
}
