"use client";

import { useEffect } from "react";
import PostItem from "../PostItem";
import { usePostsStore, Post } from "@/lib/store/zustand/posts";
import { FiRefreshCw } from "react-icons/fi";
import { useInView } from "react-intersection-observer";
import { BlueLoadingSpinner } from "@/ui/Loading";

export default function FeedClient({ user_id }: { user_id: string }) {
  const { posts, isLoading, error, hasMore, fetchFeed, subscribeToRealtime, unsubscribeFromRealtime } = usePostsStore();

  // For infinite scroll - detect when user scrolls to the bottom
  const { ref, inView } = useInView();

  // Load posts on initial render
  useEffect(() => {
    if (!isLoading && posts.length === 0) {
      // Initial load of global posts - pass user_id only for like/bookmark state
      fetchFeed(user_id, 10, 0, true);
      console.log("FeedClient: Loading initial posts");
    }
  }, [isLoading, posts.length, fetchFeed, user_id]);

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
      console.log("FeedClient: Loading more posts via infinite scroll");
      fetchFeed(user_id, 10, posts.length, false);
    }
  }, [inView, hasMore, isLoading, user_id, fetchFeed, posts.length]);

  // Pull-to-refresh functionality
  const handleRefresh = () => {
    if (user_id && !isLoading) {
      console.log("FeedClient: Refreshing posts");
      fetchFeed(user_id, 10, 0, true);
    }
  };

  if (error) {
    return (
      <div className="mx-auto mt-6 max-w-2xl rounded-lg bg-blackLight p-6 text-center">
        <h2 className="mb-2 text-xl text-red-400">Error</h2>
        <p className="text-white">{error}</p>
        <button onClick={handleRefresh} className="mt-4 rounded-md bg-gray-800 px-4 py-2 transition-colors hover:bg-gray-700">
          Try Again
        </button>
      </div>
    );
  }

  // If no posts yet but still loading the first batch
  if (posts.length === 0 && isLoading) {
    return (
      <div className="mx-auto mt-6 flex w-full max-w-2xl flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse rounded-lg bg-blackLight p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gray-700"></div>
              <div className="h-4 w-1/4 rounded bg-gray-700"></div>
            </div>
            <div className="mb-2 h-4 w-3/4 rounded bg-gray-700"></div>
            <div className="mb-2 h-4 w-2/3 rounded bg-gray-700"></div>
            <div className="mb-2 h-32 w-full rounded bg-gray-700"></div>
          </div>
        ))}
      </div>
    );
  }

  // If no posts and not loading anymore
  if (posts.length === 0 && !isLoading) {
    return (
      <div className="mx-auto mt-6 max-w-2xl rounded-lg bg-blackLight p-6 text-center">
        <h2 className="mb-2 text-xl text-white">No Posts Yet</h2>
        <p className="text-gray-400">Be the first to create a post or follow some users to see their posts here.</p>
      </div>
    );
  }

  return (
    <div className="scrollbar-thin mx-auto mt-6 flex w-full max-w-2xl flex-col gap-6 overflow-y-auto pb-12">
      {/* Refresh button at the top */}
      <div className="flex justify-center">
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-full bg-blackLight px-4 py-2 text-sm text-gray-400 transition-colors hover:bg-gray-800 hover:text-white disabled:opacity-50"
        >
          <FiRefreshCw className={`${isLoading ? "animate-spin" : ""}`} />
          Refresh Feed
        </button>
      </div>

      {/* Posts list */}
      {posts.map((post: Post) => (
        <PostItem key={post.id} post={post} />
      ))}

      {/* Loading indicator for infinite scroll */}
      {isLoading && posts.length > 0 && (
        <div className="flex justify-center p-4">
          <BlueLoadingSpinner />
        </div>
      )}

      {/* Invisible element to trigger infinite scroll */}
      {hasMore && <div ref={ref} className="h-10" />}
    </div>
  );
}
