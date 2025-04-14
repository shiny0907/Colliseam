"use client";
import { useEffect, useState } from "react";
import PostItem from "../PostItem";
import { usePostsStore, Post } from "@/lib/store/zustand/posts";
import { FiRefreshCw } from "react-icons/fi";
import { useInView } from "react-intersection-observer";
import { BlueLoadingSpinner } from "@/ui/Loading";
import { PrimaryButton, RegularButton } from "@/ui/standards/Buttons";

export default function FeedClient({ user_id }: { user_id: string }) {
  const { posts, isLoading, error, hasMore, fetchFeed, fetchFollowingFeed, fetchExploreFeed, subscribeToRealtime, unsubscribeFromRealtime } = usePostsStore();
  const [feedFilter, setFeedFilter] = useState("For You");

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

  // Handle feed filter change
  const handleFilterChange = (filter: string) => {
    setFeedFilter(filter);
    if (user_id && !isLoading) {
      fetchFilteredFeed(user_id, filter, true);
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
    <div className="scrollbar-thin mx-auto mt-5 flex w-full max-w-3xl flex-col gap-5 overflow-y-auto pb-12">
      {/* Refresh button at the top */}
      <div className="flex justify-between">
        <div className="flex gap-2">
          {feedFilters.map((filter) => (
            <RegularButton
              key={filter}
              onClick={() => handleFilterChange(filter)}
              className={`rounded-full px-4 py-2 text-xs ${feedFilter === filter ? "bg-primary font-semibold text-white" : "bg-blackLight text-white/50"}`}
            >
              {filter}
            </RegularButton>
          ))}
        </div>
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
