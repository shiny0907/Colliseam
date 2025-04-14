import { createClient } from "@/utils/supabase/server";
import FeedClient from "@/app/(main)/community/components/post/client/FeedClient";
import QuickPost from "@/app/(main)/community/components/post/QuickPost";
export default async function Feed({ user_id }: { user_id: string }) {
  const supabase = createClient();
  return (
    <div className="h-full">
      <FeedClient user_id={user_id} />
    </div>
  );
}
