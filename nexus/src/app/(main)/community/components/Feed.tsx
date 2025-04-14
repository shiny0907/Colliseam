import FeedClient from "@/app/(main)/community/components/post/client/FeedClient";
import InitPosts from "@/lib/store/initialize/InitPosts";
import { getGlobalFeed } from "@/lib/api/posts/feed";

export default async function Feed({ user_id }: { user_id: string }) {
  // Fetch initial posts from the server to hydrate the client store
  const initialLimit = 15;
  
  // Get ALL posts from everyone without user filtering
  const initialPosts = await getGlobalFeed(initialLimit, 0);
  
  console.log(`Feed component loaded with ${initialPosts.length} posts`);

  return (
    <div className="scrollbar-thin h-full">
      {/* <QuickPost user_id={user_id} username={profileData.username!} avatar_url={profileData.avatar_url!} /> */}
      <FeedClient user_id={user_id} />
      <InitPosts posts={initialPosts} />
    </div>
  );
}
