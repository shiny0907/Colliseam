"use server"
import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { Database } from '@/lib/types/supabase';
import { SupabaseClient } from '@supabase/supabase-js';

// Define custom RPC function types
type CustomSupabaseClient = SupabaseClient<Database> & {
  rpc<T>(
    fn: 'get_user_feed' | 'get_recommended_posts',
    params?: {
      p_user_id?: string;
      p_limit?: number;
      p_offset?: number;
      p_filter?: string | null;
      p_sort?: string;
    }
  ): Promise<{ data: T; error: any }>;
};

// Create a type for the database profile
interface ProfileRecord {
  id: string; 
  user_id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  // Other fields not needed for this implementation
}

export interface FeedPost {
  id: string;
  title: string;
  created_at: string;
  updated_at?: string | null;
  author: {
    user_id: string;
    username: string;
    full_name: string | null;
    avatar_url: string | null;
  };
  contentBlocks: Array<{
    id: string;
    type: "text" | "image";
    content: string;
    position: number;
  }>;
  like_count: number;
  comment_count: number;
  bookmark_count: number;
  share_count: number;
  has_liked: boolean;
  has_bookmarked: boolean;
}

export type FeedOptions = {
  limit?: number;
  offset?: number;
  filter?: string;
  sort?: 'newest' | 'popular';
  forceRefresh?: boolean;
};

export type RecommendedPost = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  user_id: string;
  created_at: string;
  updated_at: string | null;
  like_count: number;
  comment_count: number;
  username: string;
  avatar_url: string | null;
  similarity: number;
};

/**
 * Helper to handle retries for database operations
 */
async function withRetry<T>(operation: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    // Check if we should retry (ECONNRESET or similar network errors)
    const isNetworkError = 
      error instanceof Error && 
      (error.message.includes('ECONNRESET') || 
       error.message.includes('aborted') ||
       error.message.includes('network'));
    
    if (isNetworkError && retries > 0) {
      console.log(`Network error, retrying... (${retries} attempts left)`);
      // Wait for the specified delay
      await new Promise(resolve => setTimeout(resolve, delay));
      // Retry with one fewer retries
      return withRetry(operation, retries - 1, delay * 1.5);
    }
    
    // If it's not a network error or we're out of retries, rethrow
    throw error;
  }
}

/**
 * Get ALL posts from everyone without any filtering
 * To be used in the main feed
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 */
export async function getGlobalFeed(
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  try {
    const supabase = await createClient();

    // Get posts from all users
    const { data: postsData, error: postsError } = await withRetry(async () => {
      const response = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      return response;
    });

    if (postsError) {
      console.error('Error fetching global feed posts:', postsError);
      return [];
    }

    if (!postsData || postsData.length === 0) {
      console.log("No posts found for global feed");
      return [];
    }
    
    console.log(`Found ${postsData.length} posts for global feed`);

    // Extract post IDs and user IDs for additional data
    const postIds = postsData.map((post: any) => post.id);
    const userIds = [...new Set(postsData.map((post: any) => post.user_id))] as string[];

    // Get profiles for the post authors
    const { data: profiles, error: profilesError } = await withRetry(async () => {
      const response = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', userIds);
      
      return response;
    });

    if (profilesError) {
      console.error('Error fetching profiles for global feed:', profilesError);
      return [];
    }

    const profileRecords = profiles as unknown as ProfileRecord[];

    // Get content blocks for the posts
    const { data: contentBlocks, error: contentBlocksError } = await withRetry(async () => {
      const response = await supabase
        .from('content_blocks')
        .select('*')
        .in('post_id', postIds)
        .order('position', { ascending: true });
      
      return response;
    });

    if (contentBlocksError) {
      console.error('Error fetching content blocks for global feed:', contentBlocksError);
      return [];
    }

    // Format posts with all the necessary data
    return postsData.map((post: any) => {
      // Find the profile for this post
      const profile = profileRecords.find(p => p.id === post.user_id);
      
      // Get content blocks for this post
      const postContentBlocks = contentBlocks
        ? contentBlocks
            .filter((block: any) => block.post_id === post.id)
            .sort((a: any, b: any) => a.position - b.position)
            .map((block: any) => ({
              id: block.id,
              type: block.type as "text" | "image",
              content: block.content,
              position: block.position,
            }))
        : [];
      
      // Return formatted post with user-specific data
      return {
        ...post,
        author: profile ? {
          user_id: profile.id,
          username: profile.username,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
        } : undefined,
        contentBlocks: postContentBlocks,
        like_count: post.like_count || 0,
        comment_count: post.comment_count || 0,
        bookmark_count: post.bookmark_count || 0,
        share_count: post.share_count || 0,
      } as FeedPost;
    });
  } catch (error) {
    console.error('Error in getGlobalFeed:', error);
    return [];
  }
}

/**
 * Get following feed - posts from users that the current user follows
 * @param userId - ID of the current user
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 */
export async function getFollowingFeed(
  userId: string,
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  try {
    if (!userId) {
      console.error("No user ID provided for following feed");
      return [];
    }

    const supabase = await createClient();

    // First, get the list of users that the current user follows
    const { data: followingData, error: followingError } = await withRetry(async () => {
      const response = await supabase
        .from('user_follows')
        .select('followed_id')
        .eq('follower_id', userId);
      
      return response;
    });

    if (followingError || !followingData || followingData.length === 0) {
      console.log("User doesn't follow anyone or error fetching follows");
      return [];
    }

    const followingIds = followingData.map(f => f.followed_id);
    console.log(`User follows ${followingIds.length} accounts`);

    // Get posts from followed users
    const { data: postsData, error: postsError } = await withRetry(async () => {
      const response = await supabase
        .from('posts')
        .select('*')
        .in('user_id', followingIds)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      return response;
    });

    if (postsError) {
      console.error('Error fetching following feed posts:', postsError);
      return [];
    }

    if (!postsData || postsData.length === 0) {
      console.log("No posts found from followed users");
      return [];
    }
    
    console.log(`Found ${postsData.length} posts from followed users`);

    // Extract post IDs and user IDs for additional data
    const postIds = postsData.map((post: any) => post.id);
    const userIds = [...new Set(postsData.map((post: any) => post.user_id))] as string[];

    // Get profiles for the post authors
    const { data: profiles, error: profilesError } = await withRetry(async () => {
      const response = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', userIds);
      
      return response;
    });

    if (profilesError) {
      console.error('Error fetching profiles for following feed:', profilesError);
      return [];
    }

    const profileRecords = profiles as unknown as ProfileRecord[];

    // Get content blocks for the posts
    const { data: contentBlocks, error: contentBlocksError } = await withRetry(async () => {
      const response = await supabase
        .from('content_blocks')
        .select('*')
        .in('post_id', postIds)
        .order('position', { ascending: true });
      
      return response;
    });

    if (contentBlocksError) {
      console.error('Error fetching content blocks for following feed:', contentBlocksError);
      return [];
    }

    // Get the user's likes for these posts
    const { data: likes } = await withRetry(async () => {
      const response = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', userId)
        .in('post_id', postIds);
      
      return response;
    });
    
    // Get the user's bookmarks for these posts
    const { data: bookmarks } = await withRetry(async () => {
      const response = await supabase
        .from('bookmarks')
        .select('post_id')
        .eq('user_id', userId)
        .in('post_id', postIds);
      
      return response;
    });
    
    // Create lookup maps for quick access
    const likedPosts = likes ? likes.reduce((acc, like) => {
      acc[like.post_id] = true;
      return acc;
    }, {} as Record<string, boolean>) : {};
    
    const bookmarkedPosts = bookmarks ? bookmarks.reduce((acc, bookmark) => {
      acc[bookmark.post_id] = true;
      return acc;
    }, {} as Record<string, boolean>) : {};

    // Format posts with all the necessary data
    return postsData.map((post: any) => {
      // Find the profile for this post
      const profile = profileRecords.find(p => p.id === post.user_id);
      
      // Get content blocks for this post
      const postContentBlocks = contentBlocks
        ? contentBlocks
            .filter((block: any) => block.post_id === post.id)
            .sort((a: any, b: any) => a.position - b.position)
            .map((block: any) => ({
              id: block.id,
              type: block.type as "text" | "image",
              content: block.content,
              position: block.position,
            }))
        : [];
      
      // Return formatted post with user-specific data
      return {
        ...post,
        author: profile ? {
          user_id: profile.id,
          username: profile.username,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
        } : undefined,
        contentBlocks: postContentBlocks,
        has_liked: !!likedPosts[post.id],
        has_bookmarked: !!bookmarkedPosts[post.id],
        like_count: post.like_count || 0,
        comment_count: post.comment_count || 0,
        bookmark_count: post.bookmark_count || 0,
        share_count: post.share_count || 0,
      } as FeedPost;
    });
  } catch (error) {
    console.error('Error in getFollowingFeed:', error);
    return [];
  }
}

/**
 * Get personalized "For You" feed - using a mix of posts from followed users and popular posts
 * @param userId - ID of the current user
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 */
export async function getForYouFeed(
  userId: string,
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  try {
    if (!userId) {
      // If no user ID, return the global feed as fallback
      return getGlobalFeed(limit, offset);
    }

    // For personalization, we'll get:
    // 1. Some posts from users the current user follows
    // 2. Some trending/popular posts (higher like/comment counts)
    // 3. Mix them together in a way that feels personalized

    // First, get posts from followed users (about 60% of the feed)
    const followingLimit = Math.floor(limit * 0.6);
    const followingPosts = await getFollowingFeed(userId, followingLimit, offset);
    
    // Then, get some trending posts (remaining 40%)
    // We'll define trending as posts with higher engagement
    const remainingLimit = limit - followingPosts.length;
    
    // If we already have enough posts from following, just return those
    if (followingPosts.length >= limit) {
      return followingPosts.slice(0, limit);
    }
    
    // Otherwise, get trending posts to fill the feed
    const supabase = await createClient();
    
    // Get popular posts based on engagement (likes + comments)
    const { data: trendingPostsData, error: trendingError } = await withRetry(async () => {
      const response = await supabase
        .from('posts')
        .select('*')
        .order('like_count', { ascending: false })
        .order('comment_count', { ascending: false })
        .limit(remainingLimit + 5); // Get a few extra in case we need to filter
      
      return response;
    });
    
    if (trendingError || !trendingPostsData) {
      console.error('Error fetching trending posts:', trendingError);
      return followingPosts; // Return what we have
    }
    
    // Filter out any posts that are already in the following feed
    const followingPostIds = new Set(followingPosts.map(p => p.id));
    const filteredTrendingPosts = trendingPostsData.filter(p => !followingPostIds.has(p.id));
    
    // Limit to the number we need
    const trendingPostsToAdd = filteredTrendingPosts.slice(0, remainingLimit);
    
    if (trendingPostsToAdd.length === 0) {
      return followingPosts; // No trending posts to add
    }
    
    // Fetch additional data for trending posts (authors, content, etc.)
    const trendingPostIds = trendingPostsToAdd.map((post: any) => post.id);
    const trendingUserIds = [...new Set(trendingPostsToAdd.map((post: any) => post.user_id))] as string[];
    
    // Get profiles for trending post authors
    const { data: trendingProfiles, error: profilesError } = await withRetry(async () => {
      const response = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', trendingUserIds);
      
      return response;
    });
    
    if (profilesError) {
      console.error('Error fetching profiles for trending posts:', profilesError);
      return followingPosts; // Return what we have
    }
    
    const profileRecords = trendingProfiles as unknown as ProfileRecord[];
    
    // Get content blocks for trending posts
    const { data: trendingContentBlocks, error: contentBlocksError } = await withRetry(async () => {
      const response = await supabase
        .from('content_blocks')
        .select('*')
        .in('post_id', trendingPostIds)
        .order('position', { ascending: true });
      
      return response;
    });
    
    if (contentBlocksError) {
      console.error('Error fetching content blocks for trending posts:', contentBlocksError);
      return followingPosts; // Return what we have
    }
    
    // Get likes/bookmarks for trending posts
    const { data: likes } = await withRetry(async () => {
      const response = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', userId)
        .in('post_id', trendingPostIds);
      
      return response;
    });
    
    const { data: bookmarks } = await withRetry(async () => {
      const response = await supabase
        .from('bookmarks')
        .select('post_id')
        .eq('user_id', userId)
        .in('post_id', trendingPostIds);
      
      return response;
    });
    
    // Create lookup maps for quick access
    const likedPosts = likes ? likes.reduce((acc, like) => {
      acc[like.post_id] = true;
      return acc;
    }, {} as Record<string, boolean>) : {};
    
    const bookmarkedPosts = bookmarks ? bookmarks.reduce((acc, bookmark) => {
      acc[bookmark.post_id] = true;
      return acc;
    }, {} as Record<string, boolean>) : {};
    
    // Format trending posts
    const formattedTrendingPosts = trendingPostsToAdd.map((post: any) => {
      // Find the profile for this post
      const profile = profileRecords.find(p => p.id === post.user_id);
      
      // Get content blocks for this post
      const postContentBlocks = trendingContentBlocks
        ? trendingContentBlocks
            .filter((block: any) => block.post_id === post.id)
            .sort((a: any, b: any) => a.position - b.position)
            .map((block: any) => ({
              id: block.id,
              type: block.type as "text" | "image",
              content: block.content,
              position: block.position,
            }))
        : [];
      
      // Return formatted post with user-specific data
      return {
        ...post,
        author: profile ? {
          user_id: profile.id,
          username: profile.username,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
        } : undefined,
        contentBlocks: postContentBlocks,
        has_liked: !!likedPosts[post.id],
        has_bookmarked: !!bookmarkedPosts[post.id],
        like_count: post.like_count || 0,
        comment_count: post.comment_count || 0,
        bookmark_count: post.bookmark_count || 0,
        share_count: post.share_count || 0,
      } as FeedPost;
    });
    
    // Combine following and trending posts for a personalized feed
    // We'll interleave them to create a more interesting mix
    const combinedFeed = [...followingPosts, ...formattedTrendingPosts];
    
    // Sort by creation date to maintain chronological order
    combinedFeed.sort((a, b) => {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    
    console.log(`For You feed: ${followingPosts.length} following posts + ${formattedTrendingPosts.length} trending posts = ${combinedFeed.length} total`);
    
    return combinedFeed.slice(0, limit);
  } catch (error) {
    console.error('Error in getForYouFeed:', error);
    return getGlobalFeed(limit, offset); // Fallback to global feed
  }
}

/**
 * Get explore feed - focused on discovery with trending/popular posts
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 */
export async function getExploreFeed(
  userId: string = '',
  limit: number = 10,
  offset: number = 0
): Promise<FeedPost[]> {
  try {
    const supabase = await createClient();
    
    // For explore, we focus on trending/popular content
    // We'll use a mix of recent posts and posts with high engagement
    
    // Get posts with higher engagement (likes, comments, bookmarks)
    const { data: postsData, error: postsError } = await withRetry(async () => {
      const response = await supabase
        .from('posts')
        .select('*')
        .order('like_count', { ascending: false })
        .limit(limit * 2); // Get more than we need for variety
      
      return response;
    });

    if (postsError) {
      console.error('Error fetching explore feed posts:', postsError);
      return [];
    }

    if (!postsData || postsData.length === 0) {
      console.log("No posts found for explore feed");
      return [];
    }
    
    // Shuffle the posts to create variety (since we fetched more than needed)
    const shuffledPosts = [...postsData].sort(() => Math.random() - 0.5);
    
    // Take the number of posts we need
    const selectedPosts = shuffledPosts.slice(0, limit);
    
    console.log(`Selected ${selectedPosts.length} posts for explore feed`);

    // Extract post IDs and user IDs for additional data
    const postIds = selectedPosts.map((post: any) => post.id);
    const userIds = [...new Set(selectedPosts.map((post: any) => post.user_id))] as string[];

    // Get profiles for the post authors
    const { data: profiles, error: profilesError } = await withRetry(async () => {
      const response = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', userIds);
      
      return response;
    });

    if (profilesError) {
      console.error('Error fetching profiles for explore feed:', profilesError);
      return [];
    }

    const profileRecords = profiles as unknown as ProfileRecord[];

    // Get content blocks for the posts
    const { data: contentBlocks, error: contentBlocksError } = await withRetry(async () => {
      const response = await supabase
        .from('content_blocks')
        .select('*')
        .in('post_id', postIds)
        .order('position', { ascending: true });
      
      return response;
    });

    if (contentBlocksError) {
      console.error('Error fetching content blocks for explore feed:', contentBlocksError);
      return [];
    }

    // Get user-specific data if userId is provided
    let likedPosts = {} as Record<string, boolean>;
    let bookmarkedPosts = {} as Record<string, boolean>;
    
    if (userId) {
      // Get the user's likes for these posts
      const { data: likes } = await withRetry(async () => {
        const response = await supabase
          .from('post_likes')
          .select('post_id')
          .eq('user_id', userId)
          .in('post_id', postIds);
        
        return response;
      });
      
      // Get the user's bookmarks for these posts
      const { data: bookmarks } = await withRetry(async () => {
        const response = await supabase
          .from('bookmarks')
          .select('post_id')
          .eq('user_id', userId)
          .in('post_id', postIds);
        
        return response;
      });
      
      // Create lookup maps for quick access
      likedPosts = likes ? likes.reduce((acc, like) => {
        acc[like.post_id] = true;
        return acc;
      }, {} as Record<string, boolean>) : {};
      
      bookmarkedPosts = bookmarks ? bookmarks.reduce((acc, bookmark) => {
        acc[bookmark.post_id] = true;
        return acc;
      }, {} as Record<string, boolean>) : {};
    }

    // Format posts with all the necessary data
    return selectedPosts.map((post: any) => {
      // Find the profile for this post
      const profile = profileRecords.find(p => p.id === post.user_id);
      
      // Get content blocks for this post
      const postContentBlocks = contentBlocks
        ? contentBlocks
            .filter((block: any) => block.post_id === post.id)
            .sort((a: any, b: any) => a.position - b.position)
            .map((block: any) => ({
              id: block.id,
              type: block.type as "text" | "image",
              content: block.content,
              position: block.position,
            }))
        : [];
      
      // Return formatted post with user-specific data if available
      return {
        ...post,
        author: profile ? {
          user_id: profile.id,
          username: profile.username,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
        } : undefined,
        contentBlocks: postContentBlocks,
        has_liked: userId ? !!likedPosts[post.id] : false,
        has_bookmarked: userId ? !!bookmarkedPosts[post.id] : false,
        like_count: post.like_count || 0,
        comment_count: post.comment_count || 0,
        bookmark_count: post.bookmark_count || 0,
        share_count: post.share_count || 0,
      } as FeedPost;
    });
  } catch (error) {
    console.error('Error in getExploreFeed:', error);
    return [];
  }
}

/**
 * Get specific posts by their IDs
 * @param postIds Array of post IDs to fetch
 * @returns Array of posts with their profiles and content blocks
 */
export async function getFeedPosts(postIds: string[]): Promise<FeedPost[]> {
  try {
    if (!postIds.length) return [];
    
    const supabase = await createClient();

    // Get posts
    const { data: posts, error: postsError } = await withRetry(async () => {
      const response = await supabase
        .from('posts')
        .select('*')
        .in('id', postIds);
      
      return response;
    });

    if (postsError) {
      console.error('Error fetching posts by IDs:', postsError);
      return [];
    }

    if (!posts || posts.length === 0) return [];

    // Get all user IDs from posts
    const userIds = [...new Set(posts.map((post: any) => post.user_id).filter(Boolean))] as string[];

    // Get profiles
    const { data: profiles, error: profilesError } = await withRetry(async () => {
      const response = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', userIds);
      
      return response;
    });

    if (profilesError) {
      console.error('Error fetching profiles for specific posts:', profilesError);
      return [];
    }

    const profileRecords = profiles as unknown as ProfileRecord[];

    // Get content blocks for all posts
    const { data: contentBlocks, error: contentBlocksError } = await withRetry(async () => {
      const response = await supabase
        .from('content_blocks')
        .select('*')
        .in('post_id', postIds)
        .order('position', { ascending: true });
      
      return response;
    });

    if (contentBlocksError) {
      console.error('Error fetching content blocks for specific posts:', contentBlocksError);
      return [];
    }

    // Format posts with all the necessary data
    return posts.map((post: any) => {
      // Find the profile for this post
      const profile = profileRecords.find(p => p.id === post.user_id);
      
      // Get content blocks for this post
      const postContentBlocks = contentBlocks
        ? contentBlocks
            .filter((block: any) => block.post_id === post.id)
            .sort((a: any, b: any) => a.position - b.position)
            .map((block: any) => ({
              id: block.id,
              type: block.type as "text" | "image",
              content: block.content,
              position: block.position,
            }))
        : [];
      
      // Return formatted post
      return {
        ...post,
        author: profile ? {
          user_id: profile.id,
          username: profile.username,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
        } : undefined,
        contentBlocks: postContentBlocks,
        like_count: post.like_count || 0,
        comment_count: post.comment_count || 0,
        bookmark_count: post.bookmark_count || 0,
        share_count: post.share_count || 0,
        has_liked: false,
        has_bookmarked: false
      } as FeedPost;
    });
  } catch (error) {
    console.error('Error in getFeedPosts:', error);
    return [];
  }
}

/**
 * Get a custom feed for a user with filtering options
 * @param userId - The user ID to get the feed for
 * @param filter - The type of posts to include ('posted', 'upvoted', 'bookmarked')
 * @param limit - Maximum number of posts to return
 * @param offset - Number of posts to skip (for pagination)
 * @returns Array of posts with associated data
 */
export async function getCustomFeed(
  userId: string,
  filter: 'posted' | 'upvoted' | 'bookmarked',
  limit: number = 10,
  offset: number = 0,
  viewerId: string = userId // whose likes and saves to show (the person looking, not the profile's owner)
): Promise<FeedPost[]> {
  try {
    const supabase = await createClient();
    let postsData: any[] = [];
    let postsError = null;

    // Different query based on filter type
    if (filter === 'posted') {
      // Get posts created by the user
      const response = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      postsData = response.data || [];
      postsError = response.error;
    } 
    else if (filter === 'upvoted') {
      // Get posts liked by the user
      const { data: likedPosts, error: likedError } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', userId);
      
      if (likedError) {
        console.error('Error fetching liked posts:', likedError);
        return [];
      }

      if (!likedPosts?.length) return [];

      const postIds = likedPosts.map(like => like.post_id).filter(id => id !== null) as string[];
      
      const response = await supabase
        .from('posts')
        .select('*')
        .in('id', postIds)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      postsData = response.data || [];
      postsError = response.error;
    } 
    else if (filter === 'bookmarked') {
      // Get posts bookmarked by the user
      const { data: bookmarkedPosts, error: bookmarkedError } = await supabase
        .from('bookmarks')
        .select('post_id')
        .eq('user_id', userId);
      
      if (bookmarkedError) {
        console.error('Error fetching bookmarked posts:', bookmarkedError);
        return [];
      }

      if (!bookmarkedPosts?.length) return [];

      const postIds = bookmarkedPosts.map(bookmark => bookmark.post_id);
      
      const response = await supabase
        .from('posts')
        .select('*')
        .in('id', postIds)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      postsData = response.data || [];
      postsError = response.error;
    }

    if (postsError) {
      console.error('Error fetching posts:', postsError);
      return [];
    }

    if (!postsData?.length) return [];

    // Get user IDs from posts to fetch profiles
    const userIds = [...new Set(postsData.map(post => post.user_id).filter(id => id !== null) as string[])];
    
    // Get profiles for post authors
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url')
      .in('id', userIds);
    
    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
    }
    
    // Get likes and bookmarks for the current user
    const { data: userLikes, error: likesError } = await supabase
      .from('post_likes')
      .select('post_id')
      .eq('user_id', viewerId);
    
    if (likesError) {
      console.error('Error fetching likes:', likesError);
    }
    
    const { data: userBookmarks, error: bookmarksError } = await supabase
      .from('bookmarks')
      .select('post_id')
      .eq('user_id', viewerId);
    
    if (bookmarksError) {
      console.error('Error fetching bookmarks:', bookmarksError);
    }
    
    // Get comment counts for posts
    const postIds = postsData.map(post => post.id);

    // The posts' text and photos, in order (cards were empty without these)
    const { data: blockRows } = await supabase
      .from('content_blocks')
      .select('id, post_id, type, content, position')
      .in('post_id', postIds)
      .order('position', { ascending: true });
    const blocksByPost: Record<string, any[]> = {};
    (blockRows || []).forEach((b: any) => (blocksByPost[b.post_id] ||= []).push(b));
    // First, count all comments for each post
    const { data: commentData, error: commentsError } = await supabase
      .from('comments')
      .select('post_id')
      .in('post_id', postIds);
    
    if (commentsError) {
      console.error('Error fetching comments:', commentsError);
    }
    
    // Calculate comment counts manually
    const commentCounts: Record<string, number> = {};
    commentData?.forEach(comment => {
      if (comment.post_id) {
        commentCounts[comment.post_id] = (commentCounts[comment.post_id] || 0) + 1;
      }
    });
    
    // Format and return the posts with user info and interaction data
    return postsData.map(post => {
      // Find author info
      const author = profiles?.find(profile => profile.id === post.user_id);
      
      // Check if user has liked or bookmarked this post
      const isLiked = userLikes?.some(like => like.post_id === post.id) || false;
      const isBookmarked = userBookmarks?.some(bookmark => bookmark.post_id === post.id) || false;
      
      // Get comment count
      const commentCount = commentCounts[post.id] || 0;
      
      return {
        ...post,
        author: author ? {
          id: author.id,
          username: author.username,
          avatar_url: author.avatar_url,
          full_name: author.full_name
        } : undefined,
        isLiked: isLiked,
        isBookmarked: isBookmarked,
        commentCount: commentCount,
        // Add properties expected by FeedPost type
        contentBlocks: blocksByPost[post.id] || [],
        comment_count: commentCount,
        has_liked: isLiked,
        has_bookmarked: isBookmarked
      } as FeedPost;
    });
  } catch (error) {
    console.error('Error in getCustomFeed:', error);
    return [];
  }
}
