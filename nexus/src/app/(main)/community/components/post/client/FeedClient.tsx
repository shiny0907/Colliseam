"use client";
import { useEffect, useState } from "react";
import PostItem from "../PostItem";
import { usePostsStore, Post } from "@/lib/store/zustand/posts";
import { RefreshCw } from "lucide-react";
import { useInView } from "react-intersection-observer";
import { BlueLoadingSpinner } from "@/ui/Loading";
import { useBlocked } from "@/lib/useBlocked";

export default function FeedClient({ user_id }: { user_id: string }) {
  const { posts, isLoading, error, hasMore, fetchFeed, fetchFollowingFeed, fetchExploreFeed, subscribeToRealtime, unsubscribeFromRealtime } = usePostsStore();
  const [feedFilter, setFeedFilter] = useState("For You");
  const blocked = useBlocked();

  const feedFilters = ["For You", "Following", "Explore"];

  // For infinite scroll - detect when user scrolls to the bottom
  const { ref, inView } = useInView();

  // Function to fetch feed based on selected filter
  const fetchFilteredFeed = (userId: string, filter: string, refresh: boolean = false) => {
    if (filter === "For You") {
      fetchFeed(userId, 10, posts.length, refresh);
    } else if (filter === "Following") {
      fetchFollowingFeed(userId, 10, posts.length, refresh);
    } else if (filter === "Explore") {
      fetchExploreFeed(userId, 10, posts.length, refresh);
    }
  };

  // Load posts on initial render
  useEffect(() => {
    if (!isLoading && posts.length === 0) {
      // Initial load with default feed filter
      fetchFilteredFeed(user_id, feedFilter);
      console.log(`FeedClient: Loading initial posts with filter: ${feedFilter}`);
    }
  }, [isLoading, posts.length, fetchFeed, user_id, feedFilter]);

  // Set up real-time subscription
  useEffect(() => {
    if (user_id) {
      // Subscribe to real-time updates - these will complement server-loaded posts
      subscribeToRealtime();
    }

    return () => {
      unsubscribeFromRealtime();
    };
  }, [user_id, subscribeToRealtime, unsubscribeFromRealtime]);

  // Handle infinite scroll - fetch more posts when user scrolls to the bottom
  useEffect(() => {
    if (inView && hasMore && !isLoading && user_id) {
      console.log(`FeedClient: Loading more posts via infinite scroll with filter: ${feedFilter}`);
      fetchFilteredFeed(user_id, feedFilter, false);
    }
  }, [inView, hasMore, isLoading, user_id, fetchFeed, posts.length, feedFilter]);

  // Pull-to-refresh functionality
  const handleRefresh = () => {
    if (user_id && !isLoading) {
      console.log(`FeedClient: Refreshing posts with filter: ${feedFilter}`);
      fetchFilteredFeed(user_id, feedFilter, true);
    }
  };

  // A new post from any composer: show it at the top right away
  useEffect(() => {
    const onPosted = () => user_id && fetchFilteredFeed(user_id, feedFilter, true);
    window.addEventListener("colliseam:post-created", onPosted);
    return () => window.removeEventListener("colliseam:post-created", onPosted);
  }, [user_id, feedFilter]);

  // Handle feed filter change
  const handleFilterChange = (filter: string) => {
    setFeedFilter(filter);
    if (user_id && !isLoading) {
      fetchFilteredFeed(user_id, filter, true);
    }
  };

  const header = (
    <div className="flex items-center justify-between gap-3">
      <div className="ds-tabs" role="tablist">
        {feedFilters.map((filter) => (
          <button
            key={filter}
            role="tab"
            aria-selected={feedFilter === filter}
            onClick={() => handleFilterChange(filter)}
            className={`ds-tab ${feedFilter === filter ? "ds-tab-active" : ""}`}
          >
            {filter}
          </button>
        ))}
      </div>
      <button onClick={handleRefresh} disabled={isLoading} className="ds-icon-btn" title="Refresh" aria-label="Refresh feed">
        <RefreshCw size={18} strokeWidth={1.75} className={isLoading ? "animate-spin" : ""} />
      </button>
    </div>
  );

  let body;
  if (error) {
    body = (
      <div className="ds-empty">
        <p className="text-sm font-semibold text-white">The feed did not load</p>
        <p className="text-sm text-white/60">{error}</p>
        <button onClick={handleRefresh} className="ds-btn ds-btn-tertiary ds-btn-sm mt-2">
          Try again
        </button>
      </div>
    );
  } else if (posts.length === 0 && isLoading) {
    body = [1, 2, 3].map((i) => (
      <div key={i} className="ds-card flex animate-pulse flex-col gap-4 p-6">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-blackLight" />
          <div className="flex flex-col gap-2">
            <div className="h-3.5 w-32 rounded-full bg-blackLight" />
            <div className="h-3 w-20 rounded-full bg-blackLight" />
          </div>
        </div>
        <div className="h-4 w-3/4 rounded-full bg-blackLight" />
        <div className="h-3.5 w-full rounded-full bg-blackLight" />
        <div className="h-3.5 w-2/3 rounded-full bg-blackLight" />
      </div>
    ));
  } else if (posts.length === 0) {
    body = (
      <div className="ds-empty">
        <p className="text-sm font-semibold text-white">No posts yet</p>
        <p className="text-sm text-white/60">Be the first to post, or follow people to fill this feed.</p>
      </div>
    );
  } else {
    body = (
      <>
        {posts.filter((post: Post) => !blocked.has((post as any).author?.user_id ?? (post as any).user_id)).map((post: Post) => (
          <PostItem key={post.id} post={post} />
        ))}
        {isLoading && (
          <div className="flex justify-center p-4">
            <BlueLoadingSpinner />
          </div>
        )}
        {hasMore && <div ref={ref} className="h-10" />}
        {!hasMore && <p className="py-6 text-center text-sm text-white/40">You are all caught up.</p>}
      </>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {header}
      {body}
    </div>
  );
}
