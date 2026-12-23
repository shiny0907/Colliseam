import { createClient } from "@/utils/supabase/server";
import Feed from "@/app/(main)/community/components/Feed";
import PostComposer from "@/ui/ds/composer/PostComposer";

export default async function Community() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="ds-h1">Community</h1>
        <p className="ds-meta">See what people are building, ask for feedback and share your work.</p>
      </header>
      {/* the same composer the Create button opens */}
      <PostComposer variant="inline" />
      <Feed user_id={user?.id || ""} />
    </div>
  );
}
