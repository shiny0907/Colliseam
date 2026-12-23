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
    .select("username, avatar_url, full_name")
    .eq("id", user?.id || "")
    .single();

  if (profileError || !profileData) {
    console.error("Error fetching profile data:", profileError);
    return null;
  }

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="ds-h1">Community</h1>
        <p className="ds-meta">See what people are building, ask for feedback and share your work.</p>
      </header>
      <QuickPost user_id={user?.id || ""} username={profileData?.username!} avatar_url={profileData?.avatar_url!} full_name={profileData?.full_name || ""} />
      <Feed user_id={user?.id || ""} />
    </div>
  );
}
